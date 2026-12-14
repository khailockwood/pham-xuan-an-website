#!/usr/bin/env node
// PostToolUse: on each file Claude edits under src/ (and the OHMS skin), run eslint and the house
// design and copy rules (scripts/check/design-rules.mjs). Exit 2 returns the
// problems to Claude so they are fixed before moving on.
import { spawnSync } from "node:child_process";
import { join, relative } from "node:path";

const input = JSON.parse(await new Promise((r) => {
  let s = "";
  process.stdin.on("data", (d) => (s += d)).on("end", () => r(s || "{}"));
}));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const file = input.tool_input?.file_path;
if (!file) process.exit(0);
const rel = relative(root, file).split("\\").join("/");
if (!/^(?:src\/.+\.(?:tsx?|css)|scripts\/ohms\/embed\.css)$/.test(rel)) process.exit(0);

const problems = [];
const rules = spawnSync("node", [join(root, "scripts/check/design-rules.mjs"), file], { cwd: root, encoding: "utf8" });
if (rules.status) problems.push(rules.stderr.trim());

if (/\.tsx?$/.test(rel)) {
  const lint = spawnSync(join(root, "node_modules/.bin/eslint"), ["--quiet", file], { cwd: root, encoding: "utf8" });
  if (lint.status) problems.push((lint.stdout + lint.stderr).trim());
}

if (problems.length) {
  console.error(`${rel} breaks project rules:\n\n${problems.join("\n\n")}`);
  process.exit(2);
}
