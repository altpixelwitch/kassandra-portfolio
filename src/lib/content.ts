import { unstable_cache } from 'next/cache'
import { findBySlug, getPayloadClient } from '@/lib/payload'
import type { News, Work } from '@/payload-types'
import { DEFAULT_ROLES, DEFAULT_SOCIAL_LINKS, SOCIAL_LABELS } from './siteBasics'

export const getHomepage = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({
      slug: 'homepage',
      depth: 2,
      draft: false,
      overrideAccess: false,
    })
  },
  ['published-homepage-v1'],
  { tags: ['homepage'] },
)

export const getBiography = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({
      slug: 'biography',
      depth: 2,
      draft: false,
      overrideAccess: false,
    })
  },
  ['published-biography-v1'],
  { tags: ['biography'] },
)

export const getContactSettings = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({
      slug: 'contact-settings',
      depth: 1,
      draft: false,
      overrideAccess: false,
    })
  },
  ['published-contact-settings-v1'],
  { tags: ['contact-settings'] },
)

export const getPublishedAwards = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'awards',
      depth: 2,
      draft: false,
      limit: 100,
      overrideAccess: false,
      sort: ['_order', '-year', 'sortOrder', '-createdAt'],
    })
    return result.docs
  },
  ['published-awards-v2'],
  { tags: ['awards-list'] },
)

export const getPublishedNews = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'news',
      depth: 2,
      draft: false,
      limit: 100,
      overrideAccess: false,
      sort: ['_order', '-date', 'sortOrder', '-createdAt'],
    })
    return result.docs
  },
  ['published-news-v2'],
  { tags: ['news-list'] },
)

export function getPublishedNewsBySlug(slug: string) {
  return unstable_cache(
    () => findBySlug<News>('news', slug, { depth: 2 }),
    ['published-news-by-slug-v1', slug],
    { tags: ['news-list', `news:${slug}`] },
  )()
}

export async function getAwardsForFilm(filmID: Work['id']) {
  const awards = await getPublishedAwards()
  return awards.filter((award) => {
    if (!award.showOnFilmPage || !award.film) return false
    return typeof award.film === 'object' ? award.film.id === filmID : award.film === filmID
  })
}

/* The website music uploaded in the dashboard (Music & home page), or null
   to use the built-in track */
export const getSiteMusicUrl = async () => {
  try {
    const homepage = (await getHomepage()) as unknown as {
      music?: { url?: string | null } | number | null
    }
    const music = homepage.music
    return music && typeof music === 'object' && music.url ? music.url : null
  } catch {
    return null
  }
}

/* Her roles line and social links, which appear on every page (the layout
   hands them to components/SiteBasics.tsx). Anything missing falls back to
   what the site showed before they were editable. */
export const getSiteBasics = async () => {
  type Name = keyof typeof SOCIAL_LABELS
  let roles = DEFAULT_ROLES
  let socialLinks = DEFAULT_SOCIAL_LINKS
  try {
    const biography = await getBiography()
    roles = biography.roles?.trim() || DEFAULT_ROLES
  } catch {
    /* keep the default line */
  }
  try {
    const contact = (await getContactSettings()) as unknown as {
      socialLinks?: Array<{ platform?: string | null; url?: string | null }> | null
    }
    // null: never saved (keep the defaults); an empty list: she removed them all
    if (Array.isArray(contact.socialLinks)) {
      socialLinks = contact.socialLinks
        .filter((link) => link.platform && link.platform in SOCIAL_LABELS && link.url)
        .map((link) => ({
          name: link.platform as Name,
          label: SOCIAL_LABELS[link.platform as Name],
          href: (link.url as string).trim(),
        }))
    }
  } catch {
    /* keep the default links */
  }
  return { roles, socialLinks }
}
