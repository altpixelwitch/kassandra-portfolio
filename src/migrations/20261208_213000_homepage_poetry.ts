import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* The Poetry screen on the homepage (globals/Homepage.ts, poetry): a picture,
   a title and a few lines about the poem. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "homepage" ADD COLUMN IF NOT EXISTS "poetry_image_id" integer;
  ALTER TABLE "homepage" ADD COLUMN IF NOT EXISTS "poetry_title" varchar;
  ALTER TABLE "homepage" ADD COLUMN IF NOT EXISTS "poetry_synopsis" varchar;
  DO $$ BEGIN
    ALTER TABLE "homepage" ADD CONSTRAINT "homepage_poetry_image_id_media_id_fk" FOREIGN KEY ("poetry_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  CREATE INDEX IF NOT EXISTS "homepage_poetry_poetry_image_idx" ON "homepage" USING btree ("poetry_image_id");
  -- the page's saved history keeps the same fields
  ALTER TABLE "_homepage_v" ADD COLUMN IF NOT EXISTS "version_poetry_image_id" integer;
  ALTER TABLE "_homepage_v" ADD COLUMN IF NOT EXISTS "version_poetry_title" varchar;
  ALTER TABLE "_homepage_v" ADD COLUMN IF NOT EXISTS "version_poetry_synopsis" varchar;
  DO $$ BEGIN
    ALTER TABLE "_homepage_v" ADD CONSTRAINT "_homepage_v_version_poetry_image_id_media_id_fk" FOREIGN KEY ("version_poetry_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  CREATE INDEX IF NOT EXISTS "_homepage_v_version_poetry_version_poetry_image_idx" ON "_homepage_v" USING btree ("version_poetry_image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "homepage" DROP CONSTRAINT IF EXISTS "homepage_poetry_image_id_media_id_fk";
  DROP INDEX IF EXISTS "homepage_poetry_poetry_image_idx";
  ALTER TABLE "homepage" DROP COLUMN IF EXISTS "poetry_image_id";
  ALTER TABLE "homepage" DROP COLUMN IF EXISTS "poetry_title";
  ALTER TABLE "homepage" DROP COLUMN IF EXISTS "poetry_synopsis";
  ALTER TABLE "_homepage_v" DROP COLUMN IF EXISTS "version_poetry_image_id";
  ALTER TABLE "_homepage_v" DROP COLUMN IF EXISTS "version_poetry_title";
  ALTER TABLE "_homepage_v" DROP COLUMN IF EXISTS "version_poetry_synopsis";`)
}
