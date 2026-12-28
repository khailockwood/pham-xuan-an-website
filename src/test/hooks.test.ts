/**
 * The Claude Code hooks in .claude/hooks/ are code: test what they block and
 * what they let through, so a false positive or a hole shows up here first.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(__dirname, "../..");

function exec(hook: string, input: object) {
  return spawnSync("node", [join(ROOT, ".claude/hooks", hook)], {
    input: JSON.stringify(input),
    env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT },
    encoding: "utf8",
  });
}
const run = (hook: string, input: object) => exec(hook, input).status;

const bash = (command: string) => run("guard.mjs", { tool_name: "Bash", tool_input: { command } });
const edit = (rel: string) => run("guard.mjs", { tool_name: "Edit", tool_input: { file_path: join(ROOT, rel) } });
/** "ask" when the guard puts the command in front of the owner, else "" */
const decision = (command: string) => {
  const r = exec("guard.mjs", { tool_name: "Bash", tool_input: { command } });
  return r.status === 0 && r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecision : "";
};

describe("guard: git", () => {
  it.each([
    "git reset --hard",
    "git rebase main",
    "git merge main",
    "git push --force",
    "git push -f origin x",
    "git branch -D x",
    "gh pr merge 12 --merge",
    "gh pr merge --squash",
    "gh api -X PUT repos/o/r/pulls/12/merge",
  ])(
    "blocks %s",
    (cmd) => expect(bash(cmd)).toBe(2),
  );
  it.each(["git push", "git push --set-upstream origin pr/x"])(
    "asks the owner before %s",
    (cmd) => expect(decision(cmd)).toBe("ask"),
  );
  it.each([
    "git add -A",
    "git switch -c pr/x origin/main",
    "git cherry-pick abc123",
    "gh pr create --fill",
    "git status",
    "git log --oneline",
    "git branch -a",
  ])("allows %s without asking", (cmd) => {
    expect(bash(cmd)).toBe(0);
    expect(decision(cmd)).toBe("");
  });
});

describe("guard: commits need their own branch", () => {
  /** A throwaway repository checked out on `branch`, as the hook's cwd. */
  const commitOn = (branch: string, command = "git commit -m x") => {
    const dir = mkdtempSync(join(tmpdir(), "guard-branch-"));
    try {
      spawnSync("git", ["init", "-q", "-b", branch], { cwd: dir });
      return exec("guard.mjs", { tool_name: "Bash", cwd: dir, tool_input: { command } }).status;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  it("blocks a commit on main", () => expect(commitOn("main")).toBe(2));
  it("allows a commit on a change branch", () => expect(commitOn("copy-fixes")).toBe(0));
  it.each([
    "git switch main && git commit -m x",
    "git checkout main; git commit -m x",
    "git checkout -q master && git add -A && git commit -m x",
  ])("blocks switching to main and committing from a change branch: %s", (cmd) =>
    expect(commitOn("copy-fixes", cmd)).toBe(2),
  );
  it.each([
    "git switch -c pr/x origin/main && git commit -m x",
    "git checkout -b fix-main-nav origin/main && git commit -m x",
  ])("allows branching from origin/main and committing: %s", (cmd) => expect(commitOn("copy-fixes", cmd)).toBe(0));
});

describe("guard: generated files", () => {
  it.each(["src/content/ohms-index.ts", "src/content/sources.generated.ts", "public/ohms-search.json", "public/ohms-viewer/x.html"])(
    "blocks editing %s",
    (rel) => expect(edit(rel)).toBe(2),
  );
  it("allows editing source files", () => expect(edit("src/pages/Index.tsx")).toBe(0));

  const target = ["public", "ohms-search.json"].join("/");
  it.each([`echo x > ${target}`, `sed -i '' s/a/b/ ${target}`, `cp x.json ${target}`, `cat a | tee ${target}`])(
    "blocks writing with: %s",
    (cmd) => expect(bash(cmd)).toBe(2),
  );
  it.each([
    `grep -n x ${target}`,
    `find public -not -path 'public/ohms-viewer/*' 2>/dev/null`,
    `cp ${target} /tmp/copy.json`,
    "npm run ohms:index",
  ])("allows reading with: %s", (cmd) => expect(bash(cmd)).toBe(0));
});

describe("check-file: rules on each edit", () => {
  it("rejects a file that breaks a design rule, and ignores files outside src", () => {
    const dir = mkdtempSync(join(ROOT, "src/pages/.probe-"));
    const probe = join(dir, "Probe.tsx");
    writeFileSync(probe, `export const P = () => <p className="shadow-lg">{"x"}</p>;\n`);
    try {
      expect(run("check-file.mjs", { tool_name: "Edit", tool_input: { file_path: probe } })).toBe(2);
    } finally {
      rmSync(dir, { recursive: true });
    }
    expect(run("check-file.mjs", { tool_name: "Edit", tool_input: { file_path: join(ROOT, "README.md") } })).toBe(0);
    const outside = mkdtempSync(join(tmpdir(), "probe-"));
    expect(run("check-file.mjs", { tool_name: "Write", tool_input: { file_path: join(outside, "x.tsx") } })).toBe(0);
    rmSync(outside, { recursive: true });
  });

  it("passes a clean source file", () => {
    expect(run("check-file.mjs", { tool_name: "Edit", tool_input: { file_path: join(ROOT, "src/pages/Index.tsx") } })).toBe(0);
  });
});
