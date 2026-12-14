/**
 * The Claude Code hooks in .claude/hooks/ are code: test what they block and
 * what they let through, so a false positive or a hole shows up here first.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(__dirname, "../..");

function run(hook: string, input: object) {
  const r = spawnSync("node", [join(ROOT, ".claude/hooks", hook)], {
    input: JSON.stringify(input),
    env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT },
    encoding: "utf8",
  });
  return r.status;
}

const bash = (command: string) => run("guard.mjs", { tool_name: "Bash", tool_input: { command } });
const edit = (rel: string) => run("guard.mjs", { tool_name: "Edit", tool_input: { file_path: join(ROOT, rel) } });

describe("guard: git", () => {
  it.each(["git push", "git push origin main", "git reset --hard", "git rebase main", "git checkout -b x", "git branch feature"])(
    "blocks %s",
    (cmd) => expect(bash(cmd)).toBe(2),
  );
  it.each(["git add -A", "git commit -m x", "git status", "git diff HEAD", "git log --oneline", "git branch --show-current", "git branch -a"])(
    "allows %s",
    (cmd) => expect(bash(cmd)).toBe(0),
  );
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
