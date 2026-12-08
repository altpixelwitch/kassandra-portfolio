'use client'

import { createContext, useContext, type ReactNode } from 'react'

/* Two small things from the dashboard that appear on every page: her roles
   line and her social links. The site layout loads them once (lib/content.ts
   getSiteBasics) and hands them down here, so the header, menus and footers
   never have to load them separately. */

import {
  DEFAULT_ROLES,
  DEFAULT_SOCIAL_LINKS,
  type SocialLink,
} from '@/lib/siteBasics'

export type { SocialLink, SocialName } from '@/lib/siteBasics'

type SiteBasics = { roles: string; socialLinks: SocialLink[] }

const SiteBasicsContext = createContext<SiteBasics>({
  roles: DEFAULT_ROLES,
  socialLinks: DEFAULT_SOCIAL_LINKS,
})

export function SiteBasicsProvider({ children, value }: { children: ReactNode; value: SiteBasics }) {
  return <SiteBasicsContext.Provider value={value}>{children}</SiteBasicsContext.Provider>
}

export const useRoles = () => useContext(SiteBasicsContext).roles
export const useSocialLinks = () => useContext(SiteBasicsContext).socialLinks
