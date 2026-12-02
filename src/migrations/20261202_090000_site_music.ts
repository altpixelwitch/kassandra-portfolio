import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* The "Music" settings (globals/SiteMusic.ts): one optional music upload. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE IF NOT EXISTS "site_music" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"music_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  DO $$ BEGIN
    ALTER TABLE "site_music" ADD CONSTRAINT "site_music_music_id_media_id_fk" FOREIGN KEY ("music_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  CREATE INDEX IF NOT EXISTS "site_music_music_idx" ON "site_music" USING btree ("music_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "site_music" CASCADE;`)
}
