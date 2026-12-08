import HomePageClient, {
  type HomeBiography,
  type HomeNews,
  type HomeWork,
} from './components/HomePageClient'
import { getBiography, getContactSettings, getHomepage, getPublishedAwards, getPublishedNews } from '@/lib/content'
import { toAwardRow } from './components/AwardsTable'
import { getPublishedWorks } from '@/lib/works'
import { DEFAULT_ROLES } from '@/lib/siteBasics'
import type { Media, Work } from '@/payload-types'

function serializeMedia(value: number | string | Media | null | undefined) {
  if (!value || typeof value !== 'object' || !value.url) return null

  return {
    alt: value.alt,
    url: value.url,
  }
}

export default async function HomePage() {
  const [works, homepage, biography, publishedNews, publishedAwards, contactSettings] = await Promise.all([
    getPublishedWorks(),
    getHomepage(),
    getBiography(),
    getPublishedNews(),
    getPublishedAwards(),
    getContactSettings(),
  ])
  // the homepage shows the top five; the Festivals & Awards page shows all
  const awards = publishedAwards.slice(0, 5).map(toAwardRow)
  const selectedFilm =
    homepage.featuredFilm && typeof homepage.featuredFilm === 'object'
      ? (homepage.featuredFilm as Work)
      : null
  const featured = selectedFilm ?? works.find((work) => work.featured) ?? works[0]
  const portrait = serializeMedia(biography.portrait)
  const featuredVideo = serializeMedia(homepage.featuredVideo)?.url
  const heroImages =
    homepage.heroImages
      ?.map((item) => serializeMedia(item.image)?.url)
      .filter((url): url is string => Boolean(url)) ?? []

  const featuredWork: HomeWork | null = featured
    ? {
        awards: featured.awards,
        credits: featured.credits,
        description: homepage.supportingText || featured.description,
        duration: featured.duration,
        poster: serializeMedia(featured.poster),
        slug: featured.slug,
        status: featured.status,
        synopsis: featured.synopsis,
        title: featured.title,
        type: featured.type,
        trailerUrl: featured.trailerUrl,
        trailerVideo: serializeMedia(featured.trailerFile)?.url ?? null,
        // newer than payload-types.ts, hence the cast
        watchUrl: (featured as Work & { watchUrl?: string | null }).watchUrl ?? null,
        year: featured.year,
      }
    : null

  const biographyData: HomeBiography = {
    fullBiography: biography.fullBiography || '',
    // newer than payload-types.ts, hence the cast
    homepageAbout: (biography as { homepageAbout?: string | null }).homepageAbout ?? '',
    basedIn: (biography as { basedIn?: string | null }).basedIn ?? 'Paris',
    portrait,
    portraitPosition: biography.portraitPosition || 'center',
    roles: biography.roles?.trim() || DEFAULT_ROLES,
    shortBiography:
      biography.shortBiography ||
      'An international multilingual creative, with a background in film production, theatre, the healing arts, for the people and the natural world.',
  }

  const news: HomeNews[] = publishedNews.slice(0, 3).map((post) => ({
    body: post.summary || post.body || '',
    date: new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(
      new Date(post.date || post.createdAt),
    ),
    href: `/news/${post.slug}`,
    title: post.headline,
  }))

  return (
    <HomePageClient
      awards={awards}
      biography={biographyData}
      contactEmail={contactSettings.showEmail ? contactSettings.email : undefined}
      featuredVideo={featuredVideo}
      featuredWork={featuredWork}
      heroImages={heroImages}
      news={news}
    />
  )
}
