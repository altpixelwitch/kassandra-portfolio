import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* The films' "Watch film link" (Works.watchUrl): a web address shown as a
   WATCH FILM button on the film. One text column on the film and on its
   saved versions. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "works" ADD COLUMN IF NOT EXISTS "watch_url" varchar;
  ALTER TABLE "_works_v" ADD COLUMN IF NOT EXISTS "version_watch_url" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "works" DROP COLUMN IF EXISTS "watch_url";
  ALTER TABLE "_works_v" DROP COLUMN IF EXISTS "version_watch_url";`)
}
