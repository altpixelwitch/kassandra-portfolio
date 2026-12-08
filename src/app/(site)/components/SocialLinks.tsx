'use client'

import Link from 'next/link'

import { useSocialLinks } from './SiteBasics'

export type { SocialName } from './SiteBasics'

/* The social icons, from the dashboard (Contact › Social links) through
   SiteBasics, kept in one place so the menu, lower navigation and footers
   can never drift apart. */
export default function SocialLinks({
  className,
  includeMessage = false,
  label = 'Official social profiles',
}: {
  className: string
  includeMessage?: boolean
  label?: string
}) {
  const socialLinks = useSocialLinks()
  return (
    <nav aria-label={label} className={className}>
      {socialLinks.map((link) => (
        <a
          aria-label={link.label}
          href={link.href}
          key={link.name}
          rel="noopener noreferrer"
          target="_blank"
          title={link.label}
        >
          <span className="drawer__social-logo" data-icon={link.name} aria-hidden="true" />
        </a>
      ))}
      {includeMessage && (
        <Link aria-label="Send a message" href="/contact#message-form" title="Send a message">
          <span className="drawer__social-logo" data-icon="message" aria-hidden="true" />
        </Link>
      )}
    </nav>
  )
}
