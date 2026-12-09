import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'

export type SpokenWordVideo = {
  id: number | string
  title: string
  synopsis: string | null
  video: string
}

/* the on-site path (/api/media/file/…), so it plays on www. and the plain
   address alike */
const sitePath = (url: string) => {
  try {
    const parsed = new URL(url, 'http://local')
    return parsed.pathname + parsed.search
  } catch {
    return url
  }
}

/* Kass's spoken word videos for the Poetry page, in the order she set */
export const getSpokenWord = unstable_cache(
  async (): Promise<SpokenWordVideo[]> => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: 'spoken-word' as any,
      depth: 1,
      limit: 100,
      overrideAccess: false,
      sort: '_order',
    })
    return (result.docs as unknown as Array<{ id: number; title: string; synopsis?: string | null; video?: Media | number | null }>)
      .filter((doc) => doc.video && typeof doc.video === 'object' && doc.video.url)
      .map((doc) => ({
        id: doc.id,
        title: doc.title,
        synopsis: doc.synopsis?.trim() || null,
        video: sitePath((doc.video as Media).url as string),
      }))
  },
  ['spoken-word-v1'],
  { tags: ['spoken-word'] },
)
