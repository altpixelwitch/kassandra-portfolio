'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { socialLinks } from './SocialLinks'
import { navigateHome } from './homeNavigation'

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

  /* Mouse-responsive engraved cameo. All interaction stays inside the
     homepage footer, with no new markup and no effect on touch layouts. */
  useEffect(() => {
    const artwork = footerRef.current?.querySelector<HTMLElement>('.cinematic-footer__illustration')
    if (!artwork) return

    const laptop = window.matchMedia(
      '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    )
    let frame = 0
    let x = 0
    let y = 0

    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      artwork.classList.remove('is-ink-awake')
      artwork.style.setProperty('--final-ink-x', '50%')
      artwork.style.setProperty('--final-ink-y', '50%')
      artwork.style.setProperty('--final-halo-x', '0px')
      artwork.style.setProperty('--final-halo-y', '0px')
      artwork.style.setProperty('--final-etch-x', '0px')
      artwork.style.setProperty('--final-etch-y', '0px')
    }

    const enter = () => artwork.classList.add('is-ink-awake')
    const leave = () => reset()
    const move = (event: PointerEvent) => {
      const rect = artwork.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
      y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
      if (frame) return
      frame = requestAnimationFrame(() => {
        artwork.style.setProperty('--final-ink-x', `${(x * 100).toFixed(1)}%`)
        artwork.style.setProperty('--final-ink-y', `${(y * 100).toFixed(1)}%`)
        artwork.style.setProperty('--final-halo-x', `${((x - 0.5) * 24).toFixed(1)}px`)
        artwork.style.setProperty('--final-halo-y', `${((y - 0.5) * 18).toFixed(1)}px`)
        artwork.style.setProperty('--final-etch-x', `${((x - 0.5) * -10).toFixed(1)}px`)
        artwork.style.setProperty('--final-etch-y', `${((y - 0.5) * -8).toFixed(1)}px`)
        frame = 0
      })
    }

    const sync = () => {
      artwork.removeEventListener('pointerenter', enter)
      artwork.removeEventListener('pointermove', move)
      artwork.removeEventListener('pointerleave', leave)
      reset()
      if (!laptop.matches) return
      artwork.addEventListener('pointerenter', enter)
      artwork.addEventListener('pointermove', move, { passive: true })
      artwork.addEventListener('pointerleave', leave)
    }

    sync()
    laptop.addEventListener('change', sync)
    return () => {
      laptop.removeEventListener('change', sync)
      artwork.removeEventListener('pointerenter', enter)
      artwork.removeEventListener('pointermove', move)
      artwork.removeEventListener('pointerleave', leave)
      reset()
    }
  }, [])

  return (
    <footer ref={footerRef} className="cinematic-footer" aria-label="Closing credits and contact">
      <div className="cinematic-footer__masthead" aria-hidden="true">
        <span className="cinematic-footer__masthead-place">PARIS · FRANCE</span>
        {/* phones only: AFTER THE CREDITS takes PARIS · FRANCE's place on the line */}
        <span className="cinematic-footer__masthead-credits">AFTER THE CREDITS</span>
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
        <a className="cinematic-footer__rewind" href="/#home" onClick={navigateHome}>
          REWIND <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}
