#!/usr/bin/env node
// Stop: "done" means typecheck, tests, lint and build pass (CLAUDE.md).
// Runs only when the working tree differs from the last state that passed, so
// a turn that changed nothing costs nothing. Exit 2 keeps Claude working.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const input = JSON.parse(await new Promise((r) => {
  let s = "";
  process.stdin.on("data", (d) => (s += d)).on("end", () => r(s || "{}"));
}));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const STATE = join(root, ".claude/.verify-state.json");
const PATHS = ["src", "scripts", "public", "index.html", "tailwind.config.ts", "vite.config.ts", "vitest.config.ts", "eslint.config.js", "package.json", "tsconfig.json", "tsconfig.app.json"];

const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 }).stdout || "";

const status = git("status", "--porcelain", "--", ...PATHS);
if (!status.trim()) process.exit(0);

// Fingerprint: tracked diffs plus the contents of untracked files.
const h = createHash("sha256").update(git("diff", "HEAD", "--", ...PATHS));
for (const f of git("ls-files", "--others", "--exclude-standard", "--", ...PATHS).split("\n").filter(Boolean)) {
  h.update(f);
  try { h.update(readFileSync(join(root, f))); } catch { /* deleted mid-run */ }
}
const print = h.digest("hex");

const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
if (state.passed === print) process.exit(0);
if (input.stop_hook_active && state.failed === print) {
  // Blocked once already and nothing changed since: let the turn end, but say so.
  console.log(JSON.stringify({ systemMessage: "Checks still failing (typecheck / test / lint / build). See the last report above." }));
  process.exit(0);
}

for (const [name, args] of [["npm run typecheck", ["run", "typecheck"]], ["npm test", ["test"]], ["npm run lint", ["run", "lint"]], ["npm run build", ["run", "build"]]]) {
  const r = spawnSync("npm", args, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status) {
    writeFileSync(STATE, JSON.stringify({ ...state, failed: print }));
    const out = (r.stdout + r.stderr).split("\n").filter((l) => !/^npm notice/.test(l)).slice(-60).join("\n");
    console.error(`${name} failed, so the work is not done yet:\n\n${out}`);
    process.exit(2);
  }
}
writeFileSync(STATE, JSON.stringify({ passed: print }));
