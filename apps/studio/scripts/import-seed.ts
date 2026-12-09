/**
 * Imports fixture content into the Sanity dataset. Writes to production: ask first.
 *
 *   pnpm --filter @block-lab/studio seed:import --brand ember     → one brand
 *   pnpm --filter @block-lab/studio seed:import --all             → every brand
 *   … add --replace to overwrite documents that already exist
 *
 * Default is `--missing`: only documents that don't exist yet are created, so
 * edits made in the Studio are never overwritten. `--replace` resets the given
 * brands to their fixture content and discards those edits.
 */
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const studioRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2).filter((a) => a !== "--");
const brands = args.filter((_, i) => args[i - 1] === "--brand");
const all = args.includes("--all");
const replace = args.includes("--replace");

if (brands.length === 0 && !all) {
  console.error(
    "Name the brand(s) to import: --brand <slug> (repeatable), or --all for every brand.",
  );
  process.exit(1);
}

const run = (cmd: string, cmdArgs: string[]) => {
  const result = spawnSync(cmd, cmdArgs, { cwd: studioRoot, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
};

run("node", ["scripts/build-seed.ts", ...brands.flatMap((b) => ["--brand", b])]);
console.log(
  replace
    ? "Mode: --replace (existing documents are overwritten with fixture content)"
    : "Mode: --missing (existing documents are left untouched)",
);
run("pnpm", [
  "exec",
  "sanity",
  "dataset",
  "import",
  "seed/seed.ndjson",
  "--dataset",
  "production",
  replace ? "--replace" : "--missing",
]);
