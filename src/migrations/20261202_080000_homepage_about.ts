import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/* "About me on the home page" (Biography.homepageAbout): the homepage About
   me paragraphs, editable from the dashboard. Filled in with the words the
   homepage shows today, so nothing changes until Kass edits them. */
const CURRENT = "Working across cinema, literature, visual and performing arts, her creative practice explores the complexities of human nature, identity, desire, memory, and the relationship between the individual and society. Her cinematic sensibility draws upon European art cinema, Gothic romanticism, historical narratives, and psychological realism, with a particular interest in female authorship and the right to one\u2019s own narrative.\n\nHer directorial works include the short films Alive (2023) and Vamp Ink (2024). Her achievements include the DALI Best Woman Filmmaker Award at the Barcelona Planet Film Festival and the Best Experimental Short Award at the Independent Shorts Awards in Los Angeles, alongside international festival selections.\n\nBeyond her directorial work, Kassandra\u2019s experience extends to acting, film production, screenwriting, voice performance, and audiovisual media.\n\nShe holds a Bachelor of Arts in Film, with honors, and a double minor in Fine Arts and Theatre Arts, as well as a Master of Arts in Global Communications from The American University of Paris.\n\nAt the heart of her artistic practice lies a belief in cinema as a means of preserving human complexity, challenging inherited narratives, and giving expression to that which is too often misunderstood or left unspoken."

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "biography" ADD COLUMN IF NOT EXISTS "homepage_about" varchar;
  ALTER TABLE "_biography_v" ADD COLUMN IF NOT EXISTS "version_homepage_about" varchar;`)
  await db.execute(sql`UPDATE "biography" SET "homepage_about" = ${CURRENT} WHERE "homepage_about" IS NULL;`)
  await db.execute(
    sql`UPDATE "_biography_v" SET "version_homepage_about" = ${CURRENT} WHERE "version_homepage_about" IS NULL AND "latest" = true;`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "biography" DROP COLUMN IF EXISTS "homepage_about";
  ALTER TABLE "_biography_v" DROP COLUMN IF EXISTS "version_homepage_about";`)
}
