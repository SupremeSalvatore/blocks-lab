#!/usr/bin/env node
// Per-page JavaScript budget (README: ≤ 15 KB gzipped per page).
// Reads the static build, sums gzipped external + inline scripts per HTML page.
// Usage: node scripts/check-js-budget.mjs [distDir] [budgetKB]
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";

const dist = process.argv[2] ?? "apps/web/dist";
const budgetKB = Number(process.argv[3] ?? 15);

const htmlFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "_astro" ? [] : htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });

const gz = (text) => gzipSync(text).length;
let failed = 0;
const rows = [];

for (const file of htmlFiles(dist).sort()) {
  const html = readFileSync(file, "utf8");
  const external = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"[^>]*>/g)].map((m) => m[1]);
  const inline = [
    ...html.matchAll(
      /<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ]
    .map((m) => m[1])
    .filter((code) => code.trim());
  let bytes = 0;
  for (const src of new Set(external)) {
    if (/^https?:/.test(src)) {
      console.error(`✗ ${relative(dist, file)} loads a third-party script: ${src}`);
      failed++;
      continue;
    }
    bytes += gz(readFileSync(join(dist, src.split("?")[0])));
  }
  bytes += inline.reduce((sum, code) => sum + gz(code), 0);
  const kb = bytes / 1024;
  const ok = kb <= budgetKB;
  if (!ok) failed++;
  rows.push(
    `${ok ? "✓" : "✗"} ${kb.toFixed(1).padStart(5)} KB  /${relative(dist, file).replace(/index\.html$/, "")}`,
  );
}

console.log(`JS per page (gzipped), budget ${budgetKB} KB:\n${rows.join("\n")}`);
if (failed) {
  console.error(`\n${failed} page(s) over budget or loading third-party scripts.`);
  process.exit(1);
}
