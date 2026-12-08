'use client'

import { useRowLabel } from '@payloadcms/ui'

/* Each folded social link shows its name ("Instagram") instead of
   "Social link 04", so Kass can see the list at a glance */
const NAMES: Record<string, string> = {
  imdb: 'IMDb',
  vimeo: 'Vimeo',
  youtube: 'YouTube',
  instagram: 'Instagram',
  letterboxd: 'Letterboxd',
  stage32: 'Stage 32',
  x: 'X',
}

export default function SocialRowLabel() {
  const { data, rowNumber } = useRowLabel<{ platform?: string; url?: string }>()
  const name = (data?.platform && NAMES[data.platform]) || `Link ${(rowNumber ?? 0) + 1}`
  return <span>{name}</span>
}
