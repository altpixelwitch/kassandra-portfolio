'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { socialLinks } from './SocialLinks'

/* The final screen is its own closing-credit scene. The original KS XIII
   illustration is used untouched; only its surroundings animate. */
const legalLinks = [
  ['Privacy', '/privacy'],
  ['Cookies', '/cookies'],
  ['Terms', '/terms'],
  ['Copyright', '/copyright'],
  ['Accessibility', '/accessibility'],
] as const

export default function HomepageFooter({ contactEmail }: { contactEmail?: string | null }) {
  const footerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const footer = footerRef.current
    if (!footer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    /* Wait until the actual last frame has risen over News. Simply
       intersecting the viewport is not enough on laptops: the sticky News
       screen overlaps the initially transparent footer by a full viewport. */
    let frame = 0
    let finished = false
    footer.classList.add('cinematic-footer--waiting')
    const check = () => {
      frame = 0
      if (finished) return
      const box = footer.getBoundingClientRect()
      if (box.top > window.innerHeight * 0.85 || box.bottom < window.innerHeight * 0.15) return
      if (Number.parseFloat(getComputedStyle(footer).opacity) < 0.28) return
      finished = true
      footer.classList.remove('cinematic-footer--waiting')
      footer.classList.add('cinematic-footer--entered')
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
    const request = () => {
      if (!frame && !finished) frame = requestAnimationFrame(check)
    }
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    request()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])

  return (
    <footer ref={footerRef} className="cinematic-footer" aria-label="Closing credits and contact">
      <div className="cinematic-footer__masthead" aria-hidden="true">
        <span>PARIS · FRANCE</span>
        <span>THE FINAL FRAME / XIII</span>
      </div>

      <div className="cinematic-footer__scene">
        <div className="cinematic-footer__illustration">
          <span className="cinematic-footer__engraving cinematic-footer__engraving--left" aria-hidden="true" />
          <span className="cinematic-footer__engraving cinematic-footer__engraving--right" aria-hidden="true" />
          <span className="cinematic-footer__halo" aria-hidden="true" />
          <Image
            alt="KS XIII: Kassandra Stanley Shostle's original oval emblem"
            className="cinematic-footer__logo cinematic-footer__crest"
            src="/images/ks-xiii-logo-1400.png"
            width={1400}
            height={1400}
            unoptimized
            draggable={false}
          />
          <span className="cinematic-footer__plate" aria-hidden="true">XIII</span>
        </div>

        <div className="cinematic-footer__credits">
          <p className="cinematic-footer__eyebrow">AFTER THE CREDITS</p>
          <h2 className="cinematic-footer__fin">
            fin<span aria-hidden="true">.</span>
          </h2>
          <Link href="/contact" className="cinematic-footer__invitation">
            <span>BEGIN A CONVERSATION</span>
            <span className="cinematic-footer__invitation-arrow" aria-hidden="true">↗</span>
          </Link>

          <div className="cinematic-footer__elsewhere">
            <div className="cinematic-footer__elsewhere-heading">
              <span>ELSEWHERE</span>
              <span>OFFICIAL CHANNELS</span>
            </div>
            <nav className="cinematic-footer__networks" aria-label="Official profiles and contact">
              {socialLinks.map((link) => (
                <a
                  href={link.href}
                  key={link.name}
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={link.label + ' (opens in new tab)'}
                  className="cinematic-footer__network"
                >
                  <span className="drawer__social-logo" data-icon={link.name} aria-hidden="true" />
                  <span className="cinematic-footer__network-name">{link.label}</span>
                  <span className="cinematic-footer__network-arrow" aria-hidden="true">↗</span>
                </a>
              ))}
              <Link href="/contact#message-form" className="cinematic-footer__network">
                <span className="drawer__social-logo" data-icon="message" aria-hidden="true" />
                <span className="cinematic-footer__network-name">Message</span>
                <span className="cinematic-footer__network-arrow" aria-hidden="true">↗</span>
              </Link>
            </nav>
          </div>
          {contactEmail && (
            <a className="cinematic-footer__email" href={'mailto:' + contactEmail}>
              {contactEmail}
            </a>
          )}
        </div>
      </div>

      <div className="cinematic-footer__endbar">
        <p className="cinematic-footer__copyright">
          © {new Date().getFullYear()}{' '}
          <span className="notranslate" translate="no">Kassandra Stanley Shostle</span>
          . All rights reserved.
        </p>
        <nav className="cinematic-footer__legal" aria-label="Legal information">
          {legalLinks.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
        </nav>
        <a
          className="cinematic-footer__rewind"
          href="#home"
          onClick={(event) => {
            // Go straight back to the opening film frame, rather than rely on
            // the hash anchor inside the homepage's sticky scroll scenes.
            event.preventDefault()
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
          }}
        >
          REWIND <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}
