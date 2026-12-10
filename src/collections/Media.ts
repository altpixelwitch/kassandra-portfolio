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
  /* Uploading is just: choose the file, save (Emma, 10 Dec: "it just needs
     to be upload song"). The description the website needs behind the scenes
     is filled in from the file's name; the other boxes are hidden. */
  fields: [
    {
      name: 'alt',
      type: 'text',
      // filled in on the server (beforeValidate below), so never asked for
      label: 'Description',
      admin: { hidden: true },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption',
      admin: { hidden: true },
    },
    {
      name: 'relatedFilm',
      type: 'relationship',
      relationTo: 'works',
      label: 'Related film',
      admin: { hidden: true },
    },
    { ...createFolderField({ relationTo: 'folders' }), admin: { hidden: true } } as never,
    { ...createTagField({ relationTo: 'tags' }), admin: { hidden: true } } as never,
  ],
  hooks: {
    afterChange: [({ req }) => refreshPagesUsingMedia(req)],
    afterDelete: [({ req }) => refreshPagesUsingMedia(req)],
    beforeValidate: [
      validateUploadSize(500 * 1024 * 1024),
      ({ data, req }) => {
        // a plain description from the file's name, e.g. "let night ab oz"
        if (data && !String(data.alt ?? '').trim()) {
          const name = String(data.filename || req.file?.name || 'Upload')
          data.alt =
            name
              .replace(/\.[a-z0-9]+$/i, '')
              .replace(/-original$/i, '')
              .replace(/[-_]+/g, ' ')
              .replace(/\s+/g, ' ')
              .trim() || 'Upload'
        }
        return data
      },
    ],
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
