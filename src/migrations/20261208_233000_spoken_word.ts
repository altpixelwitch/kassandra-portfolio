import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* Spoken word videos (collections/SpokenWord.ts), shown on the Poetry page. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "spoken_word_id" integer;
  CREATE TABLE IF NOT EXISTS "spoken_word" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"video_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"about" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS "spoken_word_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer
  );
  CREATE TABLE IF NOT EXISTS "_spoken_word_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_video_id" integer NOT NULL,
  	"version_title" varchar NOT NULL,
  	"version_about" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS "_spoken_word_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer
  );
  DO $$ BEGIN
    ALTER TABLE "spoken_word" ADD CONSTRAINT "spoken_word_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "spoken_word_rels" ADD CONSTRAINT "spoken_word_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."spoken_word"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "spoken_word_rels" ADD CONSTRAINT "spoken_word_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_spoken_word_v" ADD CONSTRAINT "_spoken_word_v_parent_id_spoken_word_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."spoken_word"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_spoken_word_v" ADD CONSTRAINT "_spoken_word_v_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_spoken_word_v_rels" ADD CONSTRAINT "_spoken_word_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_spoken_word_v"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "_spoken_word_v_rels" ADD CONSTRAINT "_spoken_word_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_spoken_word_fk" FOREIGN KEY ("spoken_word_id") REFERENCES "public"."spoken_word"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;
  CREATE INDEX IF NOT EXISTS "spoken_word__order_idx" ON "spoken_word" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "spoken_word_video_idx" ON "spoken_word" USING btree ("video_id");
  CREATE INDEX IF NOT EXISTS "spoken_word_updated_at_idx" ON "spoken_word" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "spoken_word_created_at_idx" ON "spoken_word" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "spoken_word_rels_order_idx" ON "spoken_word_rels" USING btree ("order");
  CREATE INDEX IF NOT EXISTS "spoken_word_rels_parent_idx" ON "spoken_word_rels" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "spoken_word_rels_path_idx" ON "spoken_word_rels" USING btree ("path");
  CREATE INDEX IF NOT EXISTS "spoken_word_rels_admins_id_idx" ON "spoken_word_rels" USING btree ("admins_id");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_parent_idx" ON "_spoken_word_v" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_version_version__order_idx" ON "_spoken_word_v" USING btree ("version__order");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_version_version_video_idx" ON "_spoken_word_v" USING btree ("version_video_id");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_version_version_updated_at_idx" ON "_spoken_word_v" USING btree ("version_updated_at");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_version_version_created_at_idx" ON "_spoken_word_v" USING btree ("version_created_at");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_created_at_idx" ON "_spoken_word_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_updated_at_idx" ON "_spoken_word_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_rels_order_idx" ON "_spoken_word_v_rels" USING btree ("order");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_rels_parent_idx" ON "_spoken_word_v_rels" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_rels_path_idx" ON "_spoken_word_v_rels" USING btree ("path");
  CREATE INDEX IF NOT EXISTS "_spoken_word_v_rels_admins_id_idx" ON "_spoken_word_v_rels" USING btree ("admins_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_spoken_word_id_idx" ON "payload_locked_documents_rels" USING btree ("spoken_word_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_spoken_word_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_spoken_word_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "spoken_word_id";
  DROP TABLE IF EXISTS "_spoken_word_v_rels" CASCADE;
  DROP TABLE IF EXISTS "_spoken_word_v" CASCADE;
  DROP TABLE IF EXISTS "spoken_word_rels" CASCADE;
  DROP TABLE IF EXISTS "spoken_word" CASCADE;
  `)
}
