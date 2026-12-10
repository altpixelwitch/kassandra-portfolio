import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'

export type PerformanceVideo = {
  id: number | string
  title: string
  caption: string | null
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

/* Kass's performance videos for the Performance page, in the order she set */
export const getPerformances = unstable_cache(
  async (): Promise<PerformanceVideo[]> => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: 'performances' as any,
      depth: 1,
      limit: 100,
      overrideAccess: false,
      sort: '_order',
    })
    return (result.docs as unknown as Array<{ id: number; title: string; caption?: string | null; video?: Media | number | null }>)
      .filter((doc) => doc.video && typeof doc.video === 'object' && doc.video.url)
      .map((doc) => ({
        id: doc.id,
        title: doc.title,
        caption: doc.caption?.trim() || null,
        video: sitePath((doc.video as Media).url as string),
      }))
  },
  ['performances-v1'],
  { tags: ['performances'] },
)
