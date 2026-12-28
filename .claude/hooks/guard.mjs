#!/usr/bin/env node
// PreToolUse: refuse edits to generated files, history rewrites and merging a
// pull request (only the owner merges), and put a git push in front of the
// owner as an approval prompt (CLAUDE.md, "Working rules"). Branches, staging,
// commits and opening PRs are Claude's to do. Exit 2 sends a refusal reason to Claude;
// a permissionDecision of "ask" makes Claude Code ask the owner first.
import { execFileSync } from "node:child_process";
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

/** Set when the command reaches GitHub: asked after every refusal check passes. */
let askOwner = "";

if (tool === "Bash") {
  const cmd = String(ti.command || "");
  if (/\bgit\s+(?:reset|rebase|merge)\b|\bgit\s+push\b[^|;&]*\s(?:-f|--force(?:-with-lease)?)\b|\bgit\s+branch\s+-D\b/.test(cmd)) {
    block("History stays with the owner: no reset, rebase, local merge, force push or branch deletion.");
  }
  if (/\bgh\s+pr\s+merge\b|\bgh\s+api\b[^|;&]*\/pulls\/\d+\/merge\b/.test(cmd)) {
    block("Only the owner merges pull requests. Leave the PR open and tell the owner it is ready.");
  }
  // Every change gets its own branch and PR, so nothing is committed on main.
  if (/\bgit\s+commit\b/.test(cmd)) {
    let branch = "";
    try {
      branch = execFileSync("git", ["branch", "--show-current"], { cwd: input.cwd || root, encoding: "utf8" }).trim();
    } catch {
      /* not a repository: nothing to guard */
    }
    // The branch is read before the shell runs, so a command that switches to
    // main and then commits (`git switch main && git commit`) is caught by its
    // text. `origin/main` as a start point is fine: only a bare main counts.
    const toMain = /\bgit\s+(?:switch|checkout)\b[^|;&]*?(?<![\w/.-])(?:main|master)(?![\w/.-])/.test(cmd);
    if (branch === "main" || branch === "master" || toMain) {
      block("Each change gets its own branch and PR: create one from origin/main before committing.");
    }
  }
  if (/\bgit\s+push\b/.test(cmd)) {
    askOwner = "This pushes to GitHub. Approve only after reading the summary of what is being pushed.";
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
  if (askOwner) {
    console.log(JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: askOwner },
    }));
    process.exit(0);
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
