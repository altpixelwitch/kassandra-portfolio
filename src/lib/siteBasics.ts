/* The defaults for her roles line and social links, kept in a plain module
   so both the server (lib/content.ts) and the browser (SiteBasics.tsx) can
   read them. */

export type SocialName = 'imdb' | 'vimeo' | 'youtube' | 'instagram' | 'letterboxd' | 'stage32' | 'x'
export type SocialLink = { href: string; label: string; name: SocialName }

export const DEFAULT_ROLES = 'Filmmaker · Poet · Performance Artist · Actor · Writer'

export const SOCIAL_LABELS: Record<SocialName, string> = {
  imdb: 'IMDb',
  vimeo: 'Vimeo',
  youtube: 'YouTube',
  instagram: 'Instagram',
  letterboxd: 'Letterboxd',
  stage32: 'Stage 32',
  x: 'X',
}

/* the profiles recovered from the original portfolio: used only if the
   dashboard can't be reached (the migration copies them into it) */
export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { name: 'imdb', label: 'IMDb', href: 'https://www.imdb.com/name/nm2998964' },
  { name: 'vimeo', label: 'Vimeo', href: 'https://vimeo.com/kassandrastanley' },
  { name: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@KassandraStanley' },
  { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/rolemodelkass' },
  { name: 'letterboxd', label: 'Letterboxd', href: 'https://letterboxd.com/auteur_kass' },
  { name: 'stage32', label: 'Stage 32', href: 'https://www.stage32.com/profile/kassandrastanley' },
  { name: 'x', label: 'X', href: 'https://x.com/KristinaCoolish' },
]
