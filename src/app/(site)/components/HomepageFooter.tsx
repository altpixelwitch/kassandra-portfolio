'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { socialLinks } from './SocialLinks'
import { navigateHome } from './homeNavigation'

/* The final screen is its own closing-credit scene. The original KS XIII
   illustration is used untouched; only its surroundings animate. */
/* Hand-engraved moths for the laptop-only final-frame interaction.
   SVG paths are drawn as simple natural-history plate linework, not imagery
   generated or fetched from elsewhere. The approved KS XIII crest is intact. */
function EngravedMoth({ number }: { number: number }) {
  return (
    <span className={`cinematic-footer__moth cinematic-footer__moth--${number}`} aria-hidden="true">
      <svg viewBox="0 0 148 106" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g className="cinematic-footer__moth-wing cinematic-footer__moth-wing--left" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M70 48 C56 34 41 20 21 15 C12 12 5 19 9 30 C13 43 35 54 69 54 Z" fill="currentColor" fillOpacity=".13" strokeWidth="1.35"/>
          <path d="M69 55 C48 50 27 53 22 68 C20 80 34 91 47 86 C60 81 67 67 71 56 Z" fill="currentColor" fillOpacity=".09" strokeWidth="1.2"/>
          <path d="M66 49 Q44 34 18 22 M65 50 Q41 44 11 30 M56 38 Q46 25 27 19 M49 42 L30 33 M39 46 L20 39" strokeWidth=".65" opacity=".79"/>
          <path d="M65 57 Q46 58 27 72 M61 61 Q48 75 40 83 M53 62 Q40 70 35 79" strokeWidth=".65" opacity=".7"/>
          <path d="M17 24 L24 29 M22 22 L28 27 M29 22 L35 29 M36 25 L41 32 M18 35 L26 38 M26 41 L33 44 M37 47 L44 49 M24 71 L29 68 M27 77 L34 72 M33 82 L39 75 M42 85 L46 77" strokeWidth=".55" opacity=".45"/>
          <ellipse cx="34" cy="33" rx="6.3" ry="4.7" transform="rotate(22 34 33)" strokeWidth=".85"/>
          <ellipse cx="34" cy="33" rx="2.1" ry="1.8" transform="rotate(22 34 33)" fill="#761725" strokeWidth=".5"/>
          <path d="M15 26 Q30 12 48 31 M24 71 Q32 60 52 61" strokeDasharray="1.1 3.1" strokeWidth=".9" opacity=".7"/>
        </g>
        <g className="cinematic-footer__moth-wing cinematic-footer__moth-wing--right" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M78 48 C92 33 111 17 129 15 C138 13 144 20 139 31 C134 44 110 54 79 54 Z" fill="currentColor" fillOpacity=".13" strokeWidth="1.35"/>
          <path d="M79 55 C101 51 122 53 127 69 C129 81 113 91 100 86 C88 80 81 68 77 56 Z" fill="currentColor" fillOpacity=".09" strokeWidth="1.2"/>
          <path d="M82 49 Q105 33 131 23 M83 50 Q107 44 137 29 M92 38 Q102 26 120 20 M101 41 L120 32 M110 47 L127 39" strokeWidth=".65" opacity=".79"/>
          <path d="M84 57 Q104 58 122 72 M87 61 Q101 75 109 83 M95 61 Q109 70 114 79" strokeWidth=".65" opacity=".7"/>
          <path d="M133 25 L125 29 M127 23 L120 28 M119 22 L112 29 M111 25 L106 32 M132 35 L124 38 M124 40 L116 44 M111 47 L104 49 M123 71 L118 68 M120 77 L113 72 M114 82 L108 75 M105 85 L101 77" strokeWidth=".55" opacity=".45"/>
          <ellipse cx="114" cy="33" rx="6.5" ry="4.4" transform="rotate(-19 114 33)" strokeWidth=".85"/>
          <ellipse cx="114" cy="33" rx="2.1" ry="1.8" transform="rotate(-19 114 33)" fill="#761725" strokeWidth=".5"/>
          <path d="M133 26 Q118 12 101 31 M125 71 Q115 60 96 61" strokeDasharray="1.1 3.1" strokeWidth=".9" opacity=".7"/>
        </g>
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M71 36 Q65 26 60 17 Q56 11 52 11 M77 36 Q83 25 88 17 Q91 12 96 10" strokeWidth=".9"/>
          <path d="M67 25 L59 20 M65 22 L58 16 M81 24 L89 19 M83 20 L90 15" strokeWidth=".55" opacity=".8"/>
          <path d="M74 38 C82 38 82 51 79 72 C77 85 75 90 74 93 C71 88 70 84 69 73 C65 52 66 38 74 38 Z" fill="#b5aa99" fillOpacity=".34" strokeWidth="1.25"/>
          <ellipse cx="74" cy="34" rx="5" ry="5.5" fill="#b5aa99" fillOpacity=".23" strokeWidth="1.15"/>
          <path d="M70 48 Q74 51 79 48 M70 54 Q74 57 79 54 M70 61 Q74 64 79 61 M71 67 Q74 70 78 67 M72 75 Q74 77 77 75 M72 80 Q74 82 76 80 M73 86 L75 86" strokeWidth=".75" opacity=".82"/>
          <path d="M69 42 L64 36 M79 42 L84 36" strokeWidth=".7"/>
        </g>
      </svg>
    </span>
  )
}

const legalLinks = [
  ['Privacy', '/privacy'],
  ['Cookies', '/cookies'],
  ['Terms', '/terms'],
  ['Copyright', '/copyright'],
  ['Accessibility', '/accessibility'],
] as const

export default function HomepageFooter({ contactEmail }: { contactEmail?: string | null }) {
  const footerRef = useRef<HTMLElement>(null)
  const mothTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const releaseMoths = () => {
    const illustration = footerRef.current?.querySelector<HTMLElement>('.cinematic-footer__illustration')
    if (!illustration) return
    illustration.classList.remove('is-moth-burst')
    // Restart the short, hand-drawn flight on repeated clicks.
    void illustration.offsetWidth
    illustration.classList.add('is-moth-burst')
    if (mothTimer.current !== null) clearTimeout(mothTimer.current)
    mothTimer.current = setTimeout(() => {
      illustration.classList.remove('is-moth-burst')
      mothTimer.current = null
    }, 4800)
  }

  useEffect(() => () => {
    if (mothTimer.current !== null) clearTimeout(mothTimer.current)
  }, [])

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
          <div className="cinematic-footer__moth-flight" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6].map((number) => <EngravedMoth key={number} number={number} />)}
          </div>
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
          <button
            className="cinematic-footer__moth-trigger"
            type="button"
            onClick={releaseMoths}
            aria-label="Release the illustrated moths"
          />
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
