import React from 'react'
import type { Metadata, Viewport } from 'next'
import AnalyticsConsent from './components/AnalyticsConsent'
import LegalFooter from './components/LegalFooter'
import SiteParticles from './components/SiteParticles'
import SmoothCursor from './components/SmoothCursor'
import CinematicScroll from './components/CinematicScroll'
import ScrollLine from './components/ScrollLine'
import SiteMusic from './components/SiteMusic'
import SiteLanguage from './components/SiteLanguage'
import ScrollZoom from './components/ScrollZoom'
import { BodyCustomCode, renderHeadCustomCode } from '@/lib/make-custom-code'
import { getSiteBasics, getSiteMusicUrl } from '@/lib/content'
import { SiteBasicsProvider } from './components/SiteBasics'
import { makeSiteSettings, sanitizeHtmlAttribute } from '@/lib/make-site-settings'
import './styles.css'
import './tablet.css'

const defaultTitle = 'Kassandra Stanley Shostle'
const title = makeSiteSettings.title ?? defaultTitle
const description =
  makeSiteSettings.description ?? 'Filmmaker, poet, performance artist, actor, and writer.'
const favicon = makeSiteSettings.icons?.icon ?? '/favicon.svg'
const socialImage = makeSiteSettings.openGraph?.image
const googleAnalyticsId = sanitizeHtmlAttribute(makeSiteSettings.analytics?.googleAnalyticsId)

/* Lets the dark design reach the screen edges on phones with notches; the
   controls themselves keep clear using safe-area insets in styles.css */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#030303',
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title,
  description,
  robots: makeSiteSettings.robots?.index === false ? { follow: false, index: false } : undefined,
  icons: favicon ? { icon: favicon } : undefined,
  openGraph: {
    title,
    description,
    images: socialImage ? [socialImage] : undefined,
  },
  twitter: socialImage
    ? {
        card: 'summary_large_image',
        images: [socialImage],
      }
    : undefined,
  other: {
    copyright: 'Kassandra Stanley Shostle. All rights reserved.',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // the music uploaded in the dashboard, if any (otherwise the built-in track)
  const musicUrl = await getSiteMusicUrl()
  // her roles line and social links, from the dashboard, for every page
  const siteBasics = await getSiteBasics()
  const language = sanitizeHtmlAttribute(makeSiteSettings.language) || 'en'
  const customScripts = makeSiteSettings.customScripts

  return (
    <html lang={language}>
      <head>
        {renderHeadCustomCode(customScripts?.headStart, 'head-start')}
        {/* All fonts are served from this site (see the @font-face rules in
            styles.css), so visitors' browsers never contact Google for them */}
        {renderHeadCustomCode(customScripts?.headEnd, 'head-end')}
      </head>
      <body>
        <BodyCustomCode html={customScripts?.bodyStart} />
        <SiteBasicsProvider value={siteBasics}>
          <SiteParticles />
          <SmoothCursor />
          <CinematicScroll />
          <ScrollLine />
          <SiteMusic src={musicUrl} />
          <SiteLanguage />
          <ScrollZoom />
          <a className="figma-bypass-link" href="#root">
            Skip to content
          </a>
          <div id="root" tabIndex={-1}>
            {children}
          </div>
          <LegalFooter />
        </SiteBasicsProvider>
        {googleAnalyticsId && <AnalyticsConsent analyticsID={googleAnalyticsId} />}
        <BodyCustomCode html={customScripts?.bodyEnd} />
      </body>
    </html>
  )
}
