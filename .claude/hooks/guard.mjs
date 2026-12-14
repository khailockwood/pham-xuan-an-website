#!/usr/bin/env node
// PreToolUse: refuse edits to generated files, and the git commands that stay
// with the owner (CLAUDE.md, "Working rules"): Claude may stage and commit, but
// never pushes, rewrites history or makes branches. Exit 2 sends the reason to Claude.
import { relative } from "node:path";

const GENERATED = [
  /^src\/content\/ohms-index\.ts$/,
  /^src\/content\/sources\.generated\.ts$/,
  /^public\/ohms-search\.json$/,
  /^public\/ohms-viewer\//,
];
const REGEN = {
  ohms: "npm run ohms:build (or ohms:index)",
  sources: "npm run bib:import -- <export.rdf>",
};

const input = JSON.parse(await new Promise((r) => {
  let s = "";
  process.stdin.on("data", (d) => (s += d)).on("end", () => r(s || "{}"));
}));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const tool = input.tool_name;
const ti = input.tool_input || {};

function block(msg) {
  console.error(msg);
  process.exit(2);
}

const how = (p) => (p.includes("sources") ? REGEN.sources : REGEN.ohms);

if (tool === "Bash") {
  const cmd = String(ti.command || "");
  if (/\bgit\s+push\b/.test(cmd)) {
    block("Pushing is the owner's call. Summarize the unpushed commits for final inspection and let the owner push.");
  }
  const gitRewrite = /\bgit\s+(?:reset|rebase|merge|checkout\s+-b|switch\s+-c)\b/;
  const gitBranch = /\bgit\s+branch\s+(?!(?:--show-current|--list|-[alrv]+)(?:\s|$))\S/;
  if (gitRewrite.test(cmd) || gitBranch.test(cmd)) {
    block("History and branches stay with the owner: no reset, rebase, merge or new branches. Commit on the current branch.");
  }
  // Block only when a generated path is the *target* of a write: a redirect
  // into it, sed -i / tee / rm / truncate on it, or the destination of cp / mv.
  // Reading, listing or excluding it (find -not -path, grep) is fine.
  const paths = GENERATED.map((re) => re.source.replace(/^\^|\$$/g, "").replace(/\\/g, "").replace(/\/$/, ""));
  for (const seg of cmd.split(/&&|\|\||[;|\n]/)) {
    const hit = paths.find((p) => seg.includes(p));
    if (!hit || /npm run (?:ohms|bib):/.test(seg)) continue;
    const esc = hit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const redirect = new RegExp(`(?<![0-9&])>{1,2}\\s*["']?\\S*${esc}`).test(seg);
    const edit = new RegExp(`\\b(?:sed\\s+(?:-\\S+\\s+)*-i|tee|rm|truncate)\\b[^]*${esc}`).test(seg);
    const words = seg.trim().split(/\s+/);
    const dest = /^(?:cp|mv|rsync)$/.test(words[0]) && words.at(-1).includes(hit);
    if (redirect || edit || dest) block(`${hit} is generated. Change its source and regenerate with ${how(hit)}.`);
  }
} else {
  const file = ti.file_path || ti.notebook_path;
  if (file) {
    const rel = relative(root, file).split("\\").join("/");
    if (GENERATED.some((re) => re.test(rel))) {
      block(`${rel} is generated. Change its source and regenerate with ${how(rel)}.`);
    }
  }
}
