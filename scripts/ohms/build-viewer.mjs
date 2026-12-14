#!/usr/bin/env node
/*
 * Bake the real OHMS Viewer to static HTML
 * ========================================
 * The OHMS Viewer (https://github.com/uklibraries/ohms-viewer) is a PHP app:
 * `viewer.php?cachefile=<file>.xml` parses one OHMS XML export and renders the
 * full synchronized player — media, timestamped index, transcript, GPS map
 * points, hyperlinks, footnotes — as an HTML page driven by client-side jQuery.
 *
 * Our site is a static Vite/React app (no PHP at runtime). But the viewer only
 * needs PHP *once*, to turn an XML file into that HTML page; everything the user
 * then interacts with is client-side. So this script runs the genuine, current
 * viewer locally against each of our XML exports and writes the rendered pages
 * to `public/ohms-viewer/<id>.html`, alongside a copy of the viewer's own CSS/JS
 * assets. The result is the real viewer, self-contained and fully static.
 *
 * The one thing the viewer does at runtime is the keyword-search AJAX
 * (viewer.php?action=index|search). `search-shim.js` reproduces those two
 * endpoints in the browser; this script injects it into every baked page.
 * `segment-link-shim.js` goes in the same way, and makes the viewer's own
 * `#segment<seconds>` direct-segment links seek — upstream those are resolved
 * by viewer.php, which a baked page no longer has.
 *
 * Two things keep the bake honest, both below:
 *   - VIEWER_PATCHES, applied to the fresh clone before rendering, carries our
 *     fixes for upstream bugs (the clone is disposable, so they must live here).
 *   - assertBakedPage(), run on every page before it is written: it must end in
 *     </html>, clear a size floor, and render one index segment per <point> in
 *     the source XML. Any failure aborts the build.
 *
 * Two reductions run after rendering: transform() drops the duplicate data-ref
 * attribute the viewer writes on each annotation (assertSameMarkup() proves
 * nothing else moved), and pruneUnusedAssets() deletes viewer files no page
 * loads (other players, spare jQuery copies, unused images).
 *
 * Run it whenever the OHMS XML in public/ohms/ changes:
 *     node scripts/ohms/build-viewer.mjs
 *
 * Requirements: PHP 8 on PATH (or Homebrew's at /opt/homebrew/opt/php/bin/php)
 * and git. The committed output in public/ohms-viewer/ is what actually ships —
 * Vercel serves it as plain static files.
 */

import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const SRC = path.join(HERE, ".viewer-src"); // cloned viewer (gitignored)
const XML_DIR = path.join(ROOT, "public", "ohms");
const OUT = path.join(ROOT, "public", "ohms-viewer");
const STAGE = `${OUT}.staging`; // built here, renamed over OUT only on full success
const CACHE = path.join(SRC, "cachefiles");

// OHMS Viewer 4.0 — the modern PHP 8 line. `viewer_4.0` is a *branch*, not a tag:
// it's the current preview the project is standardizing on, superseding v3.10.16.
// Bump deliberately when upgrading; manifest.json records exactly what was baked.
const VIEWER_REPO = "https://github.com/uklibraries/ohms-viewer.git";
const VIEWER_TAG = "viewer_4.0";

const PORT = 8199;
const ORIGIN = `http://127.0.0.1:${PORT}`;
// Optional: absolute base for shareable "Direct segment link" URLs. When unset,
// those links are rewritten to a page-relative form (still works in-page).
const PUBLIC_BASE = process.env.OHMS_PUBLIC_BASE || ""; // e.g. https://site/ohms-viewer/

// Browser-facing asset dirs in viewer_4.0. Its CSS reaches into ../imgs and
// ../fonts; lib/ and vendor/ are server-side PHP (TCPDF, Composer) and are never
// referenced by the rendered page, so they don't ship. (v3's skin/ and swf/ are
// gone in 4.0.)
// Kept in sync by hand with the /ohms-viewer/ cache-header rule in vercel.json.
// Drifting only weakens caching for a new dir; it never breaks a page.
const ASSET_DIRS = ["css", "js", "imgs", "fonts"];

// Sanity floor for a baked page. The two pages truncated by the upstream
// count(null) fatal were 5,804 B; the smallest healthy page (interview41609, a
// short transcript-only export) is ~76 KB and the largest ~1.7 MB. 20 KB sits
// far below every real page and far above every known failure mode.
const MIN_PAGE_BYTES = 20_000;

// PHP's built-in server logs requests and any error output to stderr. We keep it
// (rather than the previous stdio: "ignore") so a fatal has somewhere to show up.
const PHP_LOG = path.join(HERE, ".php-server.log"); // gitignored via *.log

const log = (...a) => console.log("[ohms]", ...a);
const die = (m) => {
  console.error("[ohms] ERROR:", m);
  process.exit(1);
};

function findPhp() {
  const candidates = [
    process.env.PHP_BIN,
    "/opt/homebrew/opt/php/bin/php",
    "/usr/local/opt/php/bin/php",
    "php",
  ].filter(Boolean);
  for (const c of candidates) {
    const r = spawnSync(c, ["-v"], { encoding: "utf8" });
    if (r.status === 0) return c;
  }
  return null;
}

const TAG_MARKER = path.join(SRC, ".ohms-viewer-tag");

async function ensureViewerSrc() {
  // Reuse an existing checkout only if it's the tag/branch we want; otherwise the
  // stale source (e.g. a previous v3.10.16 clone) is removed and re-cloned, so an
  // upgrade never silently bakes the wrong viewer.
  if (existsSync(path.join(SRC, "viewer.php"))) {
    const have = existsSync(TAG_MARKER)
      ? (await fs.readFile(TAG_MARKER, "utf8")).trim()
      : "";
    if (have === VIEWER_TAG) {
      log(`viewer source present (${VIEWER_TAG}) at ${SRC}`);
      return;
    }
    log(`viewer source is '${have || "unknown"}', want '${VIEWER_TAG}' — re-cloning`);
    await fs.rm(SRC, { recursive: true, force: true });
  }
  log(`cloning ${VIEWER_REPO} @ ${VIEWER_TAG} …`);
  const r = spawnSync(
    "git",
    ["clone", "--depth", "1", "--branch", VIEWER_TAG, VIEWER_REPO, SRC],
    { stdio: "inherit" },
  );
  if (r.status !== 0) die("git clone of the OHMS viewer failed");
  await fs.writeFile(TAG_MARKER, VIEWER_TAG, "utf8");
}

/*
 * Upstream bug workarounds
 * ------------------------
 * `.viewer-src/` is a throwaway clone: ensureViewerSrc() deletes and re-clones it
 * whenever the tag marker doesn't match, so a hand-edit there does not survive.
 * Every fix we need on top of the stock viewer has to live here, in the build.
 *
 * Each entry is applied after the clone and before the PHP server starts. If
 * `find` is missing AND `replace` is not already present, we abort rather than
 * bake silently — a missing anchor means upstream moved and the patch needs a
 * human to re-check whether the bug is still there.
 */
const VIEWER_PATCHES = [
  {
    file: "tmpl/player_other.tmpl.php",
    find: "<?php if (count($interview->captions) > 0): ?>",
    replace: "<?php if (count($interview->captions ?? []) > 0): ?>",
    // app/Ohms/Interview/Version3.php only assigns $interview->captions when
    // clipsource == 'aviary'; for every other source it stays null. On PHP 8
    // count(null) is a hard TypeError ("Argument #1 must be of type
    // Countable|array, null given"), not a warning, so rendering dies mid-
    // <video> and the page is written truncated — no </html>, no index, ~5.8 KB.
    // Only <fmt>video</fmt> interviews reach this template, which is why the
    // audio ones baked fine and this shipped unnoticed.
    // Upstream: uklibraries/ohms-viewer @ viewer_4.0, tmpl/player_other.tmpl.php:41.
    why: "count(null) TypeError on non-Aviary video interviews (PHP 8)",
  },
  {
    file: "tmpl/player_other.tmpl.php",
    find: 'type="audio/<?php echo $mediaFormat ?>"',
    replace: `type="audio/<?php echo ['m4a' => 'mp4', 'mp3' => 'mpeg'][$mediaFormat] ?? $mediaFormat ?>"`,
    // The template builds the MIME type from the file extension, so .m4a
    // becomes "audio/m4a", which is not a media type: Chrome's canPlayType()
    // returns "" for it, and video.js shows "No compatible source was found
    // for this media" over a file that plays fine. .mp3 becomes the
    // non-standard "audio/mp3"; "audio/mpeg" is the registered type.
    // Upstream: uklibraries/ohms-viewer @ viewer_4.0, tmpl/player_other.tmpl.php:28.
    why: "extension used as MIME type (audio/m4a breaks the m4a recordings)",
  },
];

async function applyViewerPatches() {
  for (const patch of VIEWER_PATCHES) {
    const target = path.join(SRC, patch.file);
    if (!existsSync(target)) die(`patch target missing: ${patch.file} (upstream layout changed?)`);
    const before = await fs.readFile(target, "utf8");
    if (before.includes(patch.replace)) {
      log(`patch already applied: ${patch.file} — ${patch.why}`);
      continue;
    }
    if (!before.includes(patch.find)) {
      die(
        `patch anchor not found in ${patch.file}.\n` +
          `  expected to find: ${patch.find}\n` +
          `  reason for patch: ${patch.why}\n` +
          `  The viewer source has changed. Re-check whether the upstream bug is\n` +
          `  fixed; if so delete this entry from VIEWER_PATCHES, otherwise re-anchor it.`,
      );
    }
    await fs.writeFile(target, before.split(patch.find).join(patch.replace), "utf8");
    log(`patched ${patch.file} — ${patch.why}`);
  }
}

async function writeConfig(repositories) {
  const sections = [...repositories]
    .map(
      (name) => `
[${name}]
css = custom_default.css
footerimg =
footerimgalt =
contactemail =
contactlink =
copyrightholder = <span>Dartmouth Digital History Initiative</span>
open_graph_description = Pham Xuan An Oral History Collection
open_graph_image =
ga_tracking_id =
ga_host =
`,
    )
    .join("\n");
  const ini = `tmpDir = ${CACHE}
players = other,kaltura,youtube,soundcloud,vimeo,avalon,aviary
timezone = America/New_York
exhibit_mode = false
print_mode = false
${sections}`;
  await fs.writeFile(path.join(SRC, "config", "config.ini"), ini, "utf8");
}

/**
 * Read the facts we need out of one OHMS XML:
 *  - `repository` so the generated config.ini has a matching section, and
 *  - `points`, the number of <point> elements in the index. That is the ground
 *    truth we check each baked page against; a page that renders fewer index
 *    segments than the source has is a silently truncated page.
 * Interviews with no <index> at all (transcript-only exports) legitimately have
 * points === 0.
 */
async function inspectXml(xmlPath) {
  const xml = await fs.readFile(xmlPath, "utf8");
  const m = /<repository>([^<]*)<\/repository>/.exec(xml);
  return {
    repository: m ? m[1].trim() : "",
    points: (xml.match(/<point>/g) || []).length,
  };
}

function waitForServer(url, tries = 40) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      fetch(url)
        .then(() => resolve())
        .catch(() => {
          if (n <= 0) return reject(new Error("php server did not start"));
          setTimeout(() => attempt(n - 1), 150);
        });
    };
    attempt(tries);
  });
}

/** Rewrite the local PHP origin baked into the page, and inject our assets. */
function transform(html, id, file) {
  const target = `${PUBLIC_BASE}${id}.html`;
  // Direct segment links: http://127.0.0.1:PORT/viewer.php?cachefile=<file> → page
  html = html.split(`${ORIGIN}/viewer.php?cachefile=${file}`).join(target);
  // Any other absolute references to the local origin → page-relative.
  html = html.split(`${ORIGIN}/`).join(PUBLIC_BASE || "");
  // The viewer prints a Google Analytics tag even when no measurement ID is
  // configured: a request to Google that records nothing. Drop it.
  html = html.replace(/<!-- Google tag \(gtag\.js\) -->[\s\S]*?gtag\('config', ''\);?\s*<\/script>/, "");

  // The viewer writes data-ref twice on every transcript annotation, with the
  // same value. HTML parsers keep only the first, so dropping the second is
  // invisible to the browser (about 1,400 attributes on the largest page).
  html = html.replace(/(\sdata-ref="([^"]*)")\sdata-ref="\2"/g, "$1");

  const headInjection = `<link rel="stylesheet" href="ohms-embed.css">`;
  const bodyInjection =
    `<script src="ohms-search-shim.js"></script>\n` +
    `<script src="ohms-segment-link-shim.js"></script>`;

  // assertBakedPage() has already proved both tags are present, so these
  // replacements cannot silently no-op.
  html = html.replace("</head>", `${headInjection}\n</head>`);
  html = html.replace("</body>", `${bodyInjection}\n</body>`);
  return html;
}

/**
 * Verify one rendered page before it is written. Every check here exists because
 * the build previously shipped two pages that were fatally truncated mid-render:
 * PHP errors were suppressed, nothing looked at the output, and the broken pages
 * sat in the repo for months. A bake that cannot be verified must fail, loudly.
 *
 * Runs on the raw response, before transform() rewrites it: every check below
 * concerns what PHP produced, and transform() only rewrites URLs and appends two
 * tags. Keeping the whole definition of "valid page" in one function means there
 * is a single place to tighten it.
 *
 * @param {{id: string, html: string, points: number}} page
 */
function assertBakedPage({ id, html, points }) {
  const bytes = Buffer.byteLength(html, "utf8");

  // 1. PHP error text leaking into the body. display_errors is off, so a fatal
  //    now truncates silently rather than printing — this is the belt-and-braces
  //    check for the day someone turns display_errors back on.
  const err = /(?:Fatal error|Parse error|Uncaught \w*Error):[^\n<]{0,200}/i.exec(html);
  if (err) throw new Error(`${id}: PHP error in rendered output — ${err[0].trim()}`);

  // 2. Structural: a complete render has both closing tags transform() targets
  //    and ends with </html>. The usual cause of a miss is a PHP fatal
  //    mid-template; appending our tags to the wreckage would disguise it.
  if (!html.includes("</head>"))
    throw new Error(`${id}: rendered page has no </head> — truncated or unexpected output`);
  if (!html.includes("</body>"))
    throw new Error(`${id}: rendered page has no </body> — truncated or unexpected output`);
  if (!/<\/html>\s*$/i.test(html))
    throw new Error(`${id}: page does not end with </html> (${bytes} B) — render was truncated`);

  // 3. Size sanity.
  if (bytes < MIN_PAGE_BYTES)
    throw new Error(
      `${id}: page is only ${bytes} B, below the ${MIN_PAGE_BYTES} B floor — almost certainly truncated`,
    );

  // 4. Content: every <point> in the source XML must have become an index
  //    segment. The viewer emits each segment's anchor id more than once per
  //    page (index panel + transcript sync), so compare distinct ids.
  const segments = new Set(html.match(/id="link\d+"/g) || []).size;
  if (segments !== points)
    throw new Error(
      `${id}: ${segments} index segments rendered but the source XML has ${points} <point> elements`,
    );
}

/**
 * transform() may only rewrite URLs, drop the analytics tag and the duplicate
 * attribute, and append our two tags. The shims and the viewer's own JS read
 * this markup, so its counts must survive unchanged.
 */
function assertSameMarkup(id, before, after) {
  const count = (html, re) => (html.match(re) || []).length;
  for (const [what, re] of [
    ["index jump links", /class="[^"]*\bindexJumpLink\b/g],
    ["segment anchors", /id="link\d+"/g],
    ["annotation refs", /\sdata-ref="/g],
    ["pop-up pagination", /class="simple-pagination"/g],
  ]) {
    const a = count(before, re);
    const b = count(after, re);
    // Annotation refs drop by exactly the duplicates removed; everything else is equal.
    const dupes = count(before, /\sdata-ref="([^"]*)"\sdata-ref="\1"/g);
    const want = what === "annotation refs" ? a - dupes : a;
    if (b !== want) throw new Error(`${id}: transform changed ${what} (${a} → ${b}, expected ${want})`);
  }
}

/**
 * Delete viewer assets that nothing loads. The viewer chooses its player script
 * per page when it renders, so "used" is read from the baked pages themselves:
 * a file is kept if a page references its path, a kept stylesheet references
 * it with url(), or a kept script mentions its file name. Script mentions are
 * matched by name alone, which keeps anything a script might build a path to.
 * Repeats until nothing new is kept. src/test/ohms-viewer.test.ts checks the
 * result independently: every file a baked page links to must exist.
 */
async function pruneUnusedAssets(dest) {
  const all = [];
  const walk = async (dir) => {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p);
      else all.push(path.relative(dest, p).split(path.sep).join("/"));
    }
  };
  for (const dir of ASSET_DIRS) if (existsSync(path.join(dest, dir))) await walk(path.join(dest, dir));

  const clean = (ref) => ref.split(/[?#]/)[0].replace(/^\.\//, "");
  const read = (rel) => fs.readFile(path.join(dest, rel), "utf8");

  const keep = new Set();
  const pages = (await fs.readdir(dest)).filter((f) => f.endsWith(".html"));
  for (const page of pages) {
    const html = await read(page);
    for (const [, ref] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) keep.add(clean(ref));
  }

  const scanned = new Set();
  let grew = true;
  while (grew) {
    grew = false;
    const text = all.filter((f) => keep.has(f) && /\.(css|js)$/.test(f) && !scanned.has(f));
    for (const f of text) {
      scanned.add(f);
      const body = await read(f);
      if (f.endsWith(".css")) {
        for (const [, ref] of body.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
          if (/^(?:data:|https?:|\/\/)/.test(ref)) continue;
          keep.add(path.posix.normalize(path.posix.join(path.posix.dirname(f), clean(ref))));
        }
      } else {
        for (const g of all) if (!keep.has(g) && body.includes(path.posix.basename(g))) keep.add(g);
      }
      grew = true;
    }
  }

  const drop = all.filter((f) => !keep.has(f));
  let bytes = 0;
  for (const f of drop) {
    bytes += (await fs.stat(path.join(dest, f))).size;
    await fs.rm(path.join(dest, f));
  }
  return { files: drop.length, bytes };
}

async function copyAssets(dest) {
  await fs.mkdir(dest, { recursive: true });
  for (const dir of ASSET_DIRS) {
    const from = path.join(SRC, dir);
    // `dereference: true` copies the *contents* of any symlinks (the viewer
    // ships a few, e.g. js/viewer_flowplayer.js → viewer_other.js). Without it,
    // fs.cp writes an absolute symlink into .viewer-src/, which is gitignored
    // and absent on the deploy host — a dangling link that breaks Vite's build.
    if (existsSync(from))
      await fs.cp(from, path.join(dest, dir), { recursive: true, dereference: true });
  }
  await fs.copyFile(path.join(HERE, "search-shim.js"), path.join(dest, "ohms-search-shim.js"));
  await fs.copyFile(
    path.join(HERE, "segment-link-shim.js"),
    path.join(dest, "ohms-segment-link-shim.js")
  );
  await fs.copyFile(path.join(HERE, "embed.css"), path.join(dest, "ohms-embed.css"));
}

async function main() {
  const php = findPhp();
  if (!php) die("PHP not found. Install it (`brew install php`) or set PHP_BIN.");
  log(`using php: ${php}`);

  await ensureViewerSrc();
  await applyViewerPatches();

  const xmlFiles = (await fs.readdir(XML_DIR))
    .filter((f) => /^interview\d+\.xml$/.test(f))
    .sort();
  if (xmlFiles.length === 0) die(`no interview*.xml found in ${XML_DIR}`);
  log(`found ${xmlFiles.length} interview XML exports`);

  // Stage XML into the viewer's cachefiles dir and build matching config.
  await fs.rm(CACHE, { recursive: true, force: true });
  await fs.mkdir(CACHE, { recursive: true });
  const repositories = new Set();
  const interviews = []; // { file, id, points } — the bake loop's work list
  for (const f of xmlFiles) {
    await fs.copyFile(path.join(XML_DIR, f), path.join(CACHE, f));
    const { repository, points } = await inspectXml(path.join(XML_DIR, f));
    interviews.push({ file: f, id: f.replace(/\.xml$/, ""), points });
    repositories.add(repository || "Dartmouth DDHI");
  }
  await writeConfig(repositories);
  log(`config repositories: ${[...repositories].join(", ")}`);

  // Start the stock viewer under PHP's built-in server.
  //   display_errors=0 keeps PHP's error text out of the rendered HTML (the
  //     bundled TCPDF emits deprecation notices on every request).
  //   log_errors=1 + piped stderr sends that same text somewhere we can read.
  // The previous settings also had error_reporting=0, which suppressed errors
  // everywhere — including the fatal that truncated two pages for months. Errors
  // are now reported to the log; only their *display* is off.
  // 24575 = E_ALL & ~E_DEPRECATED (numeric so it can't be mis-parsed via -d).
  const server = spawn(
    php,
    [
      "-d", "display_errors=0",
      "-d", "log_errors=1",
      "-d", "error_reporting=24575",
      "-S", `127.0.0.1:${PORT}`,
      "-t", SRC,
    ],
    { cwd: SRC, stdio: ["ignore", "ignore", "pipe"] },
  );
  const serverErr = [];
  server.stderr.setEncoding("utf8");
  server.stderr.on("data", (d) => serverErr.push(d));
  const stop = () => {
    try {
      server.kill();
    } catch {
      /* ignore */
    }
  };
  process.on("exit", stop);

  /** The last few lines of the captured PHP stderr, for the failure message. */
  const serverLogTail = () =>
    serverErr.join("").split("\n").filter(Boolean).slice(-40).join("\n");

  try {
    await waitForServer(`${ORIGIN}/index.php`);
    log(`php server up on ${ORIGIN}`);

    /* Bake into a scratch directory and swap it over `OUT` only once all 11
       pages have passed assertBakedPage(). Writing into `OUT` directly meant a
       failure partway through left public/ohms-viewer/ half-populated — and the
       assertions added above make failing *more* likely, not less, so the old
       "rm then rebuild in place" was the wrong shape for a build that can now
       legitimately abort. Recoverable via git, but a build step should not put
       the shipped output in a state that needs recovering. */
    await fs.rm(STAGE, { recursive: true, force: true });
    await copyAssets(STAGE);
    log(`copied viewer assets → staging`);

    const manifest = [];
    for (const { file, id, points } of interviews) {
      const res = await fetch(`${ORIGIN}/viewer.php?cachefile=${encodeURIComponent(file)}`);
      if (!res.ok) throw new Error(`viewer.php returned ${res.status} for ${file}`);
      // Verify the raw render before rewriting or writing it, so a bad page
      // never reaches public/ohms-viewer/ and fails with the specific reason.
      const raw = await res.text();
      assertBakedPage({ id, html: raw, points });
      const html = transform(raw, id, file);
      assertSameMarkup(id, raw, html);
      const bytes = Buffer.byteLength(html, "utf8");
      await fs.writeFile(path.join(STAGE, `${id}.html`), html, "utf8");
      // segments === points is guaranteed by assertBakedPage, so record it once.
      manifest.push({ id, file, segments: points, bytes });
      log(`baked ${id}.html  (${points} index segments, ${bytes} B)`);
    }

    const pruned = await pruneUnusedAssets(STAGE);
    log(`pruned ${pruned.files} unused viewer assets (${Math.round(pruned.bytes / 1024)} KB)`);

    await fs.writeFile(
      path.join(STAGE, "manifest.json"),
      JSON.stringify(
        { viewer: VIEWER_TAG, builtAt: new Date().toISOString(), interviews: manifest },
        null,
        2,
      ),
      "utf8",
    );
    // All pages passed. Swap staging over the live directory.
    await fs.rm(OUT, { recursive: true, force: true });
    await fs.rename(STAGE, OUT);
    log(`done — ${manifest.length} pages in public/ohms-viewer/`);
  } catch (e) {
    const tail = serverLogTail();
    if (tail)
      console.error(
        `[ohms] --- php server stderr (last lines) ---\n${tail}\n` +
          `[ohms] --- full log: ${PHP_LOG} ---`,
      );
    throw e;
  } finally {
    // Single writer for the log, on both the success and failure paths.
    await fs.writeFile(PHP_LOG, serverErr.join(""), "utf8").catch(() => {});
    stop();
    // Staging only survives a successful run long enough to be renamed over OUT;
    // if we got here with it still on disk the bake aborted, so don't leave it.
    await fs.rm(STAGE, { recursive: true, force: true });
  }
}

main().catch((e) => die(e.stack || e.message));
