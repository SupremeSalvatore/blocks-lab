#!/usr/bin/env node
// PostToolUse hook: formats the edited file with the repo's Prettier config.
// Never blocks: a formatting failure is reported, not fatal.
import { spawnSync } from "node:child_process";
import { extname } from "node:path";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
const file = JSON.parse(raw || "{}").tool_input?.file_path;
const formattable = [
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".astro",
  ".css",
  ".json",
  ".md",
  ".yml",
  ".yaml",
];

if (file && formattable.includes(extname(file))) {
  const result = spawnSync("pnpm", ["exec", "prettier", "--write", "--ignore-unknown", file], {
    cwd: process.env.CLAUDE_PROJECT_DIR,
    encoding: "utf8",
  });
  if (result.status !== 0) console.error(`Prettier could not format ${file}:\n${result.stderr}`);
}
process.exit(0);
