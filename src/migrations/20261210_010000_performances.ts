import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Performance videos (collections/Performances.ts), shown on the Performance page. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "performances_id" integer;
  CREATE TABLE IF NOT EXISTS "performances" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"video_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"caption" varchar,
  	"subtitles" varchar,
  	"subtitles_status" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS "performances_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer
  );
  CREATE TABLE IF NOT EXISTS "_performances_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_video_id" integer NOT NULL,
  	"version_title" varchar NOT NULL,
  	"version_caption" varchar,
  	"version_subtitles" varchar,
  	"version_subtitles_status" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS "_performances_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer
  );
  DO $$ BEGIN
    ALTER TABLE "performances" ADD CONSTRAINT "performances_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "performances_rels" ADD CONSTRAINT "performances_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."performances"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "performances_rels" ADD CONSTRAINT "performances_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_performances_v" ADD CONSTRAINT "_performances_v_parent_id_performances_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."performances"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_performances_v" ADD CONSTRAINT "_performances_v_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_performances_v_rels" ADD CONSTRAINT "_performances_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_performances_v"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_performances_v_rels" ADD CONSTRAINT "_performances_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_performances_fk" FOREIGN KEY ("performances_id") REFERENCES "public"."performances"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  CREATE INDEX IF NOT EXISTS "performances__order_idx" ON "performances" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "performances_video_idx" ON "performances" USING btree ("video_id");
  CREATE INDEX IF NOT EXISTS "performances_updated_at_idx" ON "performances" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "performances_created_at_idx" ON "performances" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "performances_rels_order_idx" ON "performances_rels" USING btree ("order");
  CREATE INDEX IF NOT EXISTS "performances_rels_parent_idx" ON "performances_rels" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "performances_rels_path_idx" ON "performances_rels" USING btree ("path");
  CREATE INDEX IF NOT EXISTS "performances_rels_admins_id_idx" ON "performances_rels" USING btree ("admins_id");
  CREATE INDEX IF NOT EXISTS "_performances_v_parent_idx" ON "_performances_v" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "_performances_v_version_version__order_idx" ON "_performances_v" USING btree ("version__order");
  CREATE INDEX IF NOT EXISTS "_performances_v_version_version_video_idx" ON "_performances_v" USING btree ("version_video_id");
  CREATE INDEX IF NOT EXISTS "_performances_v_version_version_updated_at_idx" ON "_performances_v" USING btree ("version_updated_at");
  CREATE INDEX IF NOT EXISTS "_performances_v_version_version_created_at_idx" ON "_performances_v" USING btree ("version_created_at");
  CREATE INDEX IF NOT EXISTS "_performances_v_created_at_idx" ON "_performances_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_performances_v_updated_at_idx" ON "_performances_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_performances_v_rels_order_idx" ON "_performances_v_rels" USING btree ("order");
  CREATE INDEX IF NOT EXISTS "_performances_v_rels_parent_idx" ON "_performances_v_rels" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "_performances_v_rels_path_idx" ON "_performances_v_rels" USING btree ("path");
  CREATE INDEX IF NOT EXISTS "_performances_v_rels_admins_id_idx" ON "_performances_v_rels" USING btree ("admins_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_performances_id_idx" ON "payload_locked_documents_rels" USING btree ("performances_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_performances_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_performances_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "performances_id";
  DROP TABLE IF EXISTS "_performances_v_rels" CASCADE;
  DROP TABLE IF EXISTS "_performances_v" CASCADE;
  DROP TABLE IF EXISTS "performances_rels" CASCADE;
  DROP TABLE IF EXISTS "performances" CASCADE;
  `)
}
