import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* The Music page no longer has drafts (globals/Homepage.ts). A song that
   was uploaded but only saved as a draft would otherwise be left behind in
   the drafts table, so copy the newest draft's song onto the live record,
   only where the live record has none. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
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
