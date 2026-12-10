import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { ru as adminRussian } from '@payloadcms/translations/languages/ru'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Awards } from './collections/Awards'
import { ContactMessages } from './collections/ContactMessages'
import { Folders } from './collections/Folders'
import { LegalPages } from './collections/LegalPages'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { PrivateMedia } from './collections/PrivateMedia'
import { Tags } from './collections/Tags'
import { Works } from './collections/Works'
import { WritingFiles } from './collections/WritingFiles'
import { Writings } from './collections/Writings'
import { SpokenWord } from './collections/SpokenWord'
import { Performances } from './collections/Performances'
import { Biography } from './globals/Biography'
import { ContactSettings } from './globals/ContactSettings'
import { Homepage } from './globals/Homepage'
import { WebsiteSettings } from './globals/WebsiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

function requireEnvironmentVariable(name: 'DATABASE_URL' | 'PAYLOAD_SECRET') {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is required. See RAILWAY-DEPLOY.md.`)
  return value
}

const publicURL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : 'http://localhost:3000')

export default buildConfig({
  /* A way for Emma to give herself her own dashboard login without using
     anyone else's. She sets ADMIN_SETUP_EMAIL and ADMIN_SETUP_PASSWORD in
     Railway's variables (typed by her, never stored in the code); on the next
     start the account is created if it doesn't already exist. She then
     deletes both variables. Nothing happens when they're not set. */
  onInit: async (payload) => {
    const email = process.env.ADMIN_SETUP_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_SETUP_PASSWORD
    if (!email || !password) return
    try {
      const existing = await payload.find({
        collection: 'admins',
        where: { email: { equals: email } },
        limit: 1,
        overrideAccess: true,
      })
      if (existing.totalDocs > 0) {
        payload.logger.info('Admin setup: that account already exists; remove the ADMIN_SETUP variables.')
        return
      }
      await payload.create({
        collection: 'admins',
        data: { email, password },
        overrideAccess: true,
      })
      payload.logger.info('Admin setup: account created; remove the ADMIN_SETUP variables now.')
    } catch (error) {
      payload.logger.error({ err: error }, 'Admin setup: could not create the account')
    }
  },
  admin: {
    /* always dark, in the website's own colours (custom.css), whatever her
       computer's setting says */
    theme: 'dark',
    user: Admins.slug,
    constrainWidth: true,
    components: {
      beforeDashboard: ['/components/admin/CmsDashboard'],
      views: {
        security: {
          Component: '/components/admin/SecurityOverview',
          path: '/security',
        },
      },
    },
    dashboard: {
      widgets: [],
      // no "Recently viewed" box: the tiles above are the whole first page
      defaultLayout: [],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  cors: [publicURL],
  csrf: [publicURL],
  db: postgresAdapter({
    /* migrations only, in development too: the live site runs migrations, so
       a local copy that quietly "pushed" its own schema would hide a missing
       or broken migration until it reached Railway */
    push: false,
    pool: {
      connectionString: requireEnvironmentVariable('DATABASE_URL'),
    },
  }),
  editor: lexicalEditor(),
  i18n: {
    fallbackLanguage: 'en',
    // English and Russian: the language menu at the top right of the dashboard
    supportedLanguages: { en: adminLanguage, ru: adminRussian },
  },
  /* The order here is the order of the dashboard's menu: what Kass uses most
     first (her films, writing, awards, news), then her photo library, private
     files, messages and settings. Reordering changes nothing in the database. */
  collections: [
    Works,
    Writings,
    SpokenWord,
    Performances,
    Awards,
    News,
    Media,
    PrivateMedia,
    WritingFiles,
    ContactMessages,
    LegalPages,
    Admins,
    Folders,
    Tags,
  ],
  globals: [Homepage, Biography, ContactSettings, WebsiteSettings],
  /* Payload's "Edit agent instructions" (notes for AI assistants) is not used
     here; off, so it no longer shows in the dashboard menus (Emma, 9 Dec) */
  llmInstructions: false,
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  secret: requireEnvironmentVariable('PAYLOAD_SECRET'),
  serverURL: publicURL,
  /* Payload stops uploads at 20 MB unless told otherwise ("File size limit has
     been reached" on Kass's spoken word videos, Emmi, 9 Dec). Raised to match
     the 500 MB the Media collection already allows. */
  upload: {
    limits: { fileSize: 500 * 1024 * 1024 },
    requestSizeLimit: 510 * 1024 * 1024,
    uploadTimeout: 10 * 60 * 1000,
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
