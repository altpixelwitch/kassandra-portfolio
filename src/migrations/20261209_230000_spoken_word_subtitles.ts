import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Spoken word videos get automatic subtitles (collections/SpokenWord.ts, lib/captions.ts) */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "spoken_word" ADD COLUMN IF NOT EXISTS "subtitles" varchar;
  ALTER TABLE "spoken_word" ADD COLUMN IF NOT EXISTS "subtitles_status" varchar;
  DO $$ BEGIN
    IF to_regclass('"_spoken_word_v"') IS NOT NULL THEN
      ALTER TABLE "_spoken_word_v" ADD COLUMN IF NOT EXISTS "version_subtitles" varchar;
      ALTER TABLE "_spoken_word_v" ADD COLUMN IF NOT EXISTS "version_subtitles_status" varchar;
    END IF;
  END $$;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "spoken_word" DROP COLUMN IF EXISTS "subtitles";
  ALTER TABLE "spoken_word" DROP COLUMN IF EXISTS "subtitles_status";
  `)
}
