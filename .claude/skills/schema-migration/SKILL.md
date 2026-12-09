---
name: schema-migration
description: Write, dry-run and document a Sanity content migration for a schema change that affects existing content (renaming/moving/removing a field, changing a type, splitting a block). Use when a schema change would leave existing documents invalid or when asked for a migration.
---

# Schema migration

Never rename or remove a field by hand in production. Every content-affecting schema change ships with a migration in `apps/studio/migrations/`.

1. **Plan** (plan mode): which documents/blocks are affected, the before and after shapes, how to detect "already migrated" (idempotency), and the order with the schema change. Usually: add the new field → migrate → remove the old field.
2. **Count affected documents** (read-only GROQ via `sanity documents query` or Vision), e.g.
   `count(*[_type == "page" && defined(blocks[_type == "hero"].oldField)])`.
3. **Write** `apps/studio/migrations/<yyyy-mm-dd>-<name>/index.ts`:
   ```ts
   import { at, defineMigration, setIfMissing, unset } from "sanity/migrate";
   export default defineMigration({
     title: "…",
     documentTypes: ["page"],
     migrate: {
       object(node, path) {
         /* return patches; return nothing when already migrated */
       },
     },
   });
   ```
   Idempotent: running it twice changes nothing the second time.
4. **Update everything that reads the field in the same change**: Studio schema, GROQ fragment, `lib/content/schema.ts`, fixtures (they are the offline mirror of the dataset), then `pnpm typegen && pnpm typecheck && pnpm test`.
5. **Dry run** (default, writes nothing): `pnpm migrate <name>`. Show the patch summary to the user.
6. **Apply only with explicit user approval**, after a backup. Both commands write to or export from the real dataset, so ask first:
   - backup: `pnpm --filter @block-lab/studio exec sanity dataset export production backups/<date>.tar.gz`
   - apply: `pnpm migrate <name> --no-dry-run`
7. **Document** an ADR in `docs/decisions/NNNN-<name>.md` with context, the change, the migration ID, the affected document count, and how to roll back.
8. **Report**: files changed, dry-run output, and whether it was applied.
