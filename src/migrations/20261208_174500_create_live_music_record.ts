import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* The Music page had only ever been saved as drafts, so the live "homepage"
   row was never created and the previous migration had nothing to update.
   Create that row now, carrying the newest draft's song. Does nothing if
   the row already exists. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  INSERT INTO "homepage" ("music_id", "updated_at", "created_at")
  SELECT (
    SELECT "version_music_id" FROM "_homepage_v"
    WHERE "version_music_id" IS NOT NULL
    ORDER BY "updated_at" DESC NULLS LAST, "id" DESC
    LIMIT 1
  ), now(), now()
  WHERE NOT EXISTS (SELECT 1 FROM "homepage");
  UPDATE "homepage" SET "music_id" = (
    SELECT "version_music_id" FROM "_homepage_v"
    WHERE "version_music_id" IS NOT NULL
    ORDER BY "updated_at" DESC NULLS LAST, "id" DESC
    LIMIT 1
  )
  WHERE "music_id" IS NULL;`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  /* nothing to undo: the song stays chosen */
}
