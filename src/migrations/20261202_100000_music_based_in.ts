import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Website music on the Music & home page settings (Homepage.music) and
   "Based in" on About me (Biography.basedIn, starts as Paris). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "homepage" ADD COLUMN IF NOT EXISTS "music_id" integer;
  ALTER TABLE "_homepage_v" ADD COLUMN IF NOT EXISTS "version_music_id" integer;
  ALTER TABLE "biography" ADD COLUMN IF NOT EXISTS "based_in" varchar DEFAULT 'Paris';
  ALTER TABLE "_biography_v" ADD COLUMN IF NOT EXISTS "version_based_in" varchar DEFAULT 'Paris';
  CREATE INDEX IF NOT EXISTS "homepage_music_idx" ON "homepage" USING btree ("music_id");
  CREATE INDEX IF NOT EXISTS "_homepage_v_version_version_music_idx" ON "_homepage_v" USING btree ("version_music_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "homepage" DROP COLUMN IF EXISTS "music_id";
  ALTER TABLE "_homepage_v" DROP COLUMN IF EXISTS "version_music_id";
  ALTER TABLE "biography" DROP COLUMN IF EXISTS "based_in";
  ALTER TABLE "_biography_v" DROP COLUMN IF EXISTS "version_based_in";`)
}
