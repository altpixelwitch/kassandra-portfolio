import path from 'path'
import type { CollectionConfig, PayloadRequest } from 'payload'
import { revalidateTag } from 'next/cache'

import { createFolderField, createTagField } from 'payload'
import { validateUploadSize } from '@/hooks/validateUpload'

/* A photo or video can sit on any page (the homepage film, a film's poster,
   a news story, the biography...). When one is changed or deleted, refresh
   every saved page, so nothing keeps pointing at a file that is gone. */
const refreshPagesUsingMedia = async (req: PayloadRequest) => {
  for (const tag of [
    'homepage',
    'biography',
    'contact-settings',
    'awards-list',
    'news-list',
    'works-list',
    'writings-list',
    'spoken-word',
  ]) {
    revalidateTag(tag, { expire: 0 })
  }
  for (const [collection, prefix] of [
    ['works', 'work'],
    ['news', 'news'],
    ['writings', 'writing'],
  ] as const) {
    try {
      const { docs } = await req.payload.find({
        collection,
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { slug: true },
        req,
      })
      for (const doc of docs as { slug?: string | null }[]) {
        if (doc.slug) revalidateTag(`${prefix}:${doc.slug}`, { expire: 0 })
      }
    } catch (error) {
      req.payload.logger.error({ err: error, msg: `Could not refresh ${collection} pages` })
    }
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Photo or Video',
    plural: 'Photos & Videos',
  },
  admin: {
    description:
      'Every photo and video you have uploaded. You can also upload straight from a film, post or award.',
    group: 'Photo & Video Library',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Description for visitors using screen readers',
      admin: {
        description: 'Briefly describe what is shown.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption',
    },
    {
      name: 'relatedFilm',
      type: 'relationship',
      relationTo: 'works',
      label: 'Related film',
      admin: {
        description: 'Optional. Helps you organise the library.',
      },
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  hooks: {
    afterChange: [({ req }) => refreshPagesUsingMedia(req)],
    afterDelete: [({ req }) => refreshPagesUsingMedia(req)],
    beforeValidate: [validateUploadSize(500 * 1024 * 1024)],
  },
  upload: {
    staticDir: path.join(process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads'), 'media'),
    allowRestrictedFileTypes: false,
    // audio too, for the website music (globals/SiteMusic.ts)
    mimeTypes: ['image/*', 'video/*', 'audio/*'],
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      return headers
    },
    pasteURL: false,
  },
}
