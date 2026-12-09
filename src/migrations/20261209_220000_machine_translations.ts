import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Automatic translations of text written in the dashboard (lib/autoTranslate.ts).
   A plain table, not a Payload collection: nobody edits it, it only remembers
   each translation so a line is translated once per language. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE IF NOT EXISTS "machine_translations" (
    "lang" varchar NOT NULL,
    "source_hash" varchar NOT NULL,
    "source" text NOT NULL,
    "text" text NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    PRIMARY KEY ("lang", "source_hash")
  );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "machine_translations";`)
}
