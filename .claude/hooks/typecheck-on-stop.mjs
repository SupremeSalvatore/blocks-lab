#!/usr/bin/env node
// Stop hook: before Claude ends its turn, run the strict typecheck if any
// TypeScript/Astro file changed. On failure, exit 2 sends the errors back to
// Claude so it fixes them instead of reporting "done".
// The AI can forget a rule; the hook can't (README: Guardrails).
import { spawnSync } from "node:child_process";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw || "{}");

// Already continuing because of this hook: don't loop forever.
if (input.stop_hook_active) process.exit(0);

const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const git = (args) => spawnSync("git", args, { cwd, encoding: "utf8" }).stdout ?? "";
const changed = (
  git(["diff", "--name-only", "HEAD"]) + git(["ls-files", "--others", "--exclude-standard"])
)
  .split("\n")
  .filter((f) => /\.(ts|tsx|astro|mjs)$/.test(f));

if (changed.length === 0) process.exit(0);

const result = spawnSync("pnpm", ["typecheck"], { cwd, encoding: "utf8" });
if (result.status !== 0) {
  const output = `${result.stdout}\n${result.stderr}`
    .split("\n")
    .filter((l) => /error/i.test(l))
    .slice(0, 40);
  console.error(`pnpm typecheck failed. Fix these before finishing:\n${output.join("\n")}`);
  process.exit(2);
}
process.exit(0);
