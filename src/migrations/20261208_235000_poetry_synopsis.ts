import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Poetry videos (collections/SpokenWord.ts) get a synopsis again */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "spoken_word" ADD COLUMN IF NOT EXISTS "synopsis" varchar;
  ALTER TABLE "_spoken_word_v" ADD COLUMN IF NOT EXISTS "version_synopsis" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "spoken_word" DROP COLUMN IF EXISTS "synopsis";
  ALTER TABLE "_spoken_word_v" DROP COLUMN IF EXISTS "version_synopsis";
  `)
}
