import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Social links become editable on the Contact page (globals/ContactSettings
   .ts, socialLinks). Written by hand rather than generated, because the
   generator also wanted to drop the Home page's old drafts table.

   The seven profiles the site has shown until now are copied in, both on the
   live record and on the newest saved version, since the dashboard opens
   the newest version: without them there, the list would look empty and
   the next Publish would remove every icon from the website. */
const LINKS: Array<[string, string]> = [
  ['imdb', 'https://www.imdb.com/name/nm2998964'],
  ['vimeo', 'https://vimeo.com/kassandrastanley'],
  ['youtube', 'https://www.youtube.com/@KassandraStanley'],
  ['instagram', 'https://www.instagram.com/rolemodelkass'],
  ['letterboxd', 'https://letterboxd.com/auteur_kass'],
  ['stage32', 'https://www.stage32.com/profile/kassandrastanley'],
  ['x', 'https://x.com/KristinaCoolish'],
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_contact_settings_social_links_platform" AS ENUM('imdb', 'vimeo', 'youtube', 'instagram', 'letterboxd', 'stage32', 'x');
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum__contact_settings_v_version_social_links_platform" AS ENUM('imdb', 'vimeo', 'youtube', 'instagram', 'letterboxd', 'stage32', 'x');
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;

  CREATE TABLE IF NOT EXISTS "contact_settings_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_contact_settings_social_links_platform",
  	"url" varchar
  );
  CREATE TABLE IF NOT EXISTS "_contact_settings_v_version_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__contact_settings_v_version_social_links_platform",
  	"url" varchar,
  	"_uuid" varchar
  );

  DO $$ BEGIN
    ALTER TABLE "contact_settings_social_links" ADD CONSTRAINT "contact_settings_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_settings"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_contact_settings_v_version_social_links" ADD CONSTRAINT "_contact_settings_v_version_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_contact_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;

  CREATE INDEX IF NOT EXISTS "contact_settings_social_links_order_idx" ON "contact_settings_social_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "contact_settings_social_links_parent_id_idx" ON "contact_settings_social_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_contact_settings_v_version_social_links_order_idx" ON "_contact_settings_v_version_social_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_contact_settings_v_version_social_links_parent_id_idx" ON "_contact_settings_v_version_social_links" USING btree ("_parent_id");

  -- the live record may never have been created (only drafts saved)
  INSERT INTO "contact_settings" ("_status", "updated_at", "created_at")
  SELECT 'published', now(), now()
  WHERE NOT EXISTS (SELECT 1 FROM "contact_settings");`)

  for (const [index, [platform, url]] of LINKS.entries()) {
    const order = index + 1
    await db.execute(sql`
    INSERT INTO "contact_settings_social_links" ("_order", "_parent_id", "id", "platform", "url")
    SELECT ${order}, s."id", substr(md5(random()::text || clock_timestamp()::text), 1, 24),
      ${platform}::"enum_contact_settings_social_links_platform", ${url}
    FROM (SELECT "id" FROM "contact_settings" ORDER BY "id" LIMIT 1) s
    WHERE NOT EXISTS (SELECT 1 FROM "contact_settings_social_links" l WHERE l."_parent_id" = s."id" AND l."platform" = ${platform}::"enum_contact_settings_social_links_platform");`)
    // one statement per call: queries with values can't hold two
    await db.execute(sql`
    INSERT INTO "_contact_settings_v_version_social_links" ("_order", "_parent_id", "platform", "url", "_uuid")
    SELECT ${order}, v."id",
      ${platform}::"enum__contact_settings_v_version_social_links_platform", ${url},
      substr(md5(random()::text || clock_timestamp()::text), 1, 24)
    FROM (SELECT "id" FROM "_contact_settings_v" ORDER BY "updated_at" DESC NULLS LAST, "id" DESC LIMIT 1) v
    WHERE NOT EXISTS (SELECT 1 FROM "_contact_settings_v_version_social_links" l WHERE l."_parent_id" = v."id" AND l."platform" = ${platform}::"enum__contact_settings_v_version_social_links_platform");`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "contact_settings_social_links" CASCADE;
  DROP TABLE IF EXISTS "_contact_settings_v_version_social_links" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_contact_settings_social_links_platform";
  DROP TYPE IF EXISTS "public"."enum__contact_settings_v_version_social_links_platform";`)
}
