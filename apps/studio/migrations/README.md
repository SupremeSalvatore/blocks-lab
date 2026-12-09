# Content migrations

Schema changes that affect existing content ship with a migration here, never as a manual edit in production.

- Create: `pnpm --filter @block-lab/studio exec sanity migrations create`
- Each migration is `migrations/<name>/index.ts` using `defineMigration` from `sanity/migrate`.
- Dry run (the default, writes nothing): `pnpm --filter @block-lab/studio exec sanity migrations run <name>`
- Apply: add `--no-dry-run`, only after reviewing the dry-run output and with a fresh dataset export.

Migrations must be idempotent: running one twice changes nothing the second time.
Document each one in `docs/decisions/` (the `schema-migration` skill does this).
