'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { socialLinks } from './SocialLinks'
import { navigateHome } from './homeNavigation'

/* The final screen is its own closing-credit scene. The original KS XIII
   illustration is used untouched; only its surroundings animate. */
/* The three ink-drawn silhouettes deliberately resemble old natural-history
   engraving plates: irregular wings, vein-work, spots and hatching. No sprites,
   photographs, AI imagery or external animation libraries are loaded. */
function EngravedMoth({ species }: { species: number }) {
  if (species === 1) {
    // Long, angular hawk moth with irregular veining.
    return (
      <svg viewBox="0 0 150 102" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g className="cinematic-footer__moth-wing--left" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M73 44 C59 35 34 21 7 14 Q24 35 18 47 C35 49 48 60 72 57 Z" fill="currentColor" fillOpacity=".08" strokeWidth="1.35"/>
          <path d="M71 56 C50 51 34 54 21 70 Q29 78 35 84 C48 79 57 69 73 59 Z" fill="currentColor" fillOpacity=".065" strokeWidth="1.1"/>
          <path d="M68 46 L17 22 M65 48 L25 34 M61 53 L22 46 M55 44 L37 26 M48 46 L30 36 M68 58 Q44 66 30 75 M58 59 L39 78" strokeWidth=".68" opacity=".9"/>
          <path d="M17 24 l4 9 m2 -5 l5 7 m0 -3 l5 7 m-2 -1 l5 7 m5 -17 l4 8 m-15 18 l7 -2 m-3 6 l8 -3 m-4 8 l7 -4 m-4 8 l6 -5 M20 45 l8 -2" strokeWidth=".56" opacity=".62"/>
          <path d="M20 30 Q37 38 55 46 M27 68 Q38 64 53 60" strokeDasharray="1.4 3" strokeWidth=".8"/>
        </g>
        <g className="cinematic-footer__moth-wing--right" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M77 44 C96 31 123 21 144 12 Q130 32 132 45 C113 51 102 59 78 57 Z" fill="currentColor" fillOpacity=".08" strokeWidth="1.35"/>
          <path d="M80 57 C98 52 119 56 130 70 Q121 80 111 84 C98 76 90 68 77 59 Z" fill="currentColor" fillOpacity=".065" strokeWidth="1.1"/>
          <path d="M82 46 L133 21 M87 50 L124 33 M90 53 L133 45 M97 43 L118 25 M103 46 L121 37 M81 58 Q105 64 119 75 M91 59 L111 78" strokeWidth=".68" opacity=".9"/>
          <path d="M135 24 l-5 9 m-1 -5 l-6 7 m1 -3 l-7 8 m2 -1 l-5 7 m-4 -19 l-5 8 m16 18 l-8 -2 m4 7 l-7 -3 m4 8 l-8 -5 m3 8 l-6 -5 M130 45 l-9 -2" strokeWidth=".55" opacity=".62"/>
          <path d="M130 29 Q112 37 95 46 M123 67 Q111 63 96 60" strokeDasharray="1.1 3.2" strokeWidth=".8"/>
        </g>
        <g stroke="currentColor" strokeLinecap="round">
          <path d="M73 39 Q69 25 59 14 M78 39 Q82 24 91 13" strokeWidth=".8"/>
          <path d="M71 41 C63 43 67 65 71 84 Q75 99 78 83 C82 62 83 42 77 41 Z" fill="currentColor" fillOpacity=".18" strokeWidth="1.3"/>
          <path d="M70 52 L79 52 M69 59 L80 58 M70 66 L79 65 M71 72 L78 72 M72 79 L77 78" strokeWidth=".55"/>
          <ellipse cx="74.5" cy="39" rx="5" ry="4.3" fill="currentColor" fillOpacity=".14" strokeWidth=".9"/>
        </g>
      </svg>
    )
  }
  if (species === 2) {
    // A broad silk moth: frayed-looking wing margins and round false eyes.
    return (
      <svg viewBox="0 0 150 112" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g className="cinematic-footer__moth-wing--left" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M71 48 C56 25 42 13 24 13 Q14 14 16 23 C5 26 5 43 14 52 Q9 65 23 71 C36 69 56 61 71 58 Z" fill="currentColor" fillOpacity=".10" strokeWidth="1.45"/>
          <path d="M68 59 C48 58 23 69 20 86 Q22 95 38 97 C53 92 64 77 73 64 Z" fill="currentColor" fillOpacity=".065" strokeWidth="1.2"/>
          <path d="M67 49 Q46 31 21 22 M65 52 Q40 47 11 40 M67 56 Q38 55 18 66 M60 48 Q51 27 35 18 M54 54 Q34 41 20 34 M68 64 Q42 75 31 92 M61 64 Q42 67 24 83" strokeWidth=".55" opacity=".84"/>
          <path d="M21 25 l8 4 m-13 3 l9 3 m-11 5 l9 2 m-9 7 l10 0 m-6 10 l9 -2 m-4 13 l8 -4 m-5 14 l9 -5 m2 14 l7 -7 m5 9 l4 -7 M29 18 l7 7" strokeWidth=".6" opacity=".55"/>
          <ellipse cx="36" cy="42" rx="12" ry="9" transform="rotate(17 36 42)" strokeWidth="1"/>
          <ellipse cx="36" cy="42" rx="6" ry="4.5" transform="rotate(17 36 42)" strokeWidth=".75" fill="currentColor" fillOpacity=".14"/>
          <circle cx="36" cy="42" r="2.5" fill="#761725"/>
        </g>
        <g className="cinematic-footer__moth-wing--right" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M79 48 C94 24 110 13 126 14 Q138 16 134 25 C146 27 145 43 136 53 Q141 63 129 72 C112 69 95 61 79 59 Z" fill="currentColor" fillOpacity=".10" strokeWidth="1.45"/>
          <path d="M82 59 C102 57 126 67 130 86 Q127 98 111 97 C96 92 86 77 77 64 Z" fill="currentColor" fillOpacity=".065" strokeWidth="1.2"/>
          <path d="M83 49 Q104 31 131 23 M85 52 Q110 47 141 40 M82 56 Q109 56 132 65 M91 48 Q100 28 117 20 M96 54 Q114 42 131 34 M82 64 Q105 75 119 92 M89 64 Q108 67 126 83" strokeWidth=".55" opacity=".84"/>
          <path d="M132 25 l-9 4 m13 4 l-10 3 m12 4 l-9 2 m10 8 l-10 0 m5 10 l-9 -2 m4 13 l-8 -4 m6 14 l-9 -5 m-1 14 l-7 -7 m-4 9 l-4 -7 M121 19 l-8 6" strokeWidth=".6" opacity=".55"/>
          <ellipse cx="114" cy="42" rx="12" ry="9" transform="rotate(-13 114 42)" strokeWidth="1"/>
          <ellipse cx="114" cy="42" rx="6" ry="4.5" transform="rotate(-13 114 42)" strokeWidth=".75" fill="currentColor" fillOpacity=".14"/>
          <circle cx="114" cy="42" r="2.5" fill="#761725"/>
        </g>
        <g stroke="currentColor" strokeLinecap="round">
          <path d="M73 34 Q63 21 51 14 M77 34 Q87 22 99 14 M67 29 l-6 -8 m3 12 l-8 -6 m30 2 l6 -8 m-3 12 l8 -6" strokeWidth=".9"/>
          <path d="M73 39 C68 45 67 66 70 84 L74 100 L79 83 C82 63 81 44 76 39 Z" fill="currentColor" fillOpacity=".21" strokeWidth="1.2"/>
          <path d="M70 52 L79 52 M69 59 L80 59 M70 65 L79 65 M71 72 L78 72 M72 78 L77 78 M72 86 L76 86" strokeWidth=".55" opacity=".8"/>
          <ellipse cx="75" cy="36" rx="6" ry="6.5" fill="currentColor" fillOpacity=".20" strokeWidth="1"/>
        </g>
      </svg>
    )
  }

  // Speckled woodland moth: finer veining, hatching and asymmetrical wing spots.
  return (
    <svg viewBox="0 0 148 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g className="cinematic-footer__moth-wing--left" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 48 C56 34 41 20 21 15 C12 12 5 19 9 30 C13 43 35 54 69 54 Z" fill="currentColor" fillOpacity=".13" strokeWidth="1.35"/>
        <path d="M69 55 C48 50 27 53 22 68 C20 80 34 91 47 86 C60 81 67 67 71 56 Z" fill="currentColor" fillOpacity=".09" strokeWidth="1.2"/>
        <path d="M66 49 Q44 34 18 22 M65 50 Q41 44 11 30 M56 38 Q46 25 27 19 M49 42 L30 33 M39 46 L20 39" strokeWidth=".65" opacity=".79"/>
        <path d="M65 57 Q46 58 27 72 M61 61 Q48 75 40 83 M53 62 Q40 70 35 79" strokeWidth=".65" opacity=".7"/>
        <path d="M17 24 L24 29 M22 22 L28 27 M29 22 L35 29 M36 25 L41 32 M18 35 L26 38 M26 41 L33 44 M37 47 L44 49 M24 71 L29 68 M27 77 L34 72 M33 82 L39 75 M42 85 L46 77" strokeWidth=".55" opacity=".45"/>
        <ellipse cx="34" cy="33" rx="6.3" ry="4.7" transform="rotate(22 34 33)" strokeWidth=".85"/>
        <ellipse cx="34" cy="33" rx="2.1" ry="1.8" transform="rotate(22 34 33)" fill="#761725" strokeWidth=".5"/>
        <path d="M15 26 Q30 12 48 31 M24 71 Q32 60 52 61" strokeDasharray="1.1 3.1" strokeWidth=".9" opacity=".7"/>
      </g>
      <g className="cinematic-footer__moth-wing--right" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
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
        <path d="M74 38 C82 38 82 51 79 72 C77 85 75 90 74 93 C71 88 70 84 69 73 C65 52 66 38 74 38 Z" fill="currentColor" fillOpacity=".34" strokeWidth="1.25"/>
        <ellipse cx="74" cy="34" rx="5" ry="5.5" fill="currentColor" fillOpacity=".23" strokeWidth="1.15"/>
        <path d="M70 48 Q74 51 79 48 M70 54 Q74 57 79 54 M70 61 Q74 64 79 61 M71 67 Q74 70 78 67 M72 75 Q74 77 77 75 M72 80 Q74 82 76 80 M73 86 L75 86" strokeWidth=".75" opacity=".82"/>
        <path d="M69 42 L64 36 M79 42 L84 36" strokeWidth=".7"/>
      </g>
    </svg>
  )
}

type SwarmMoth = {
  id: number
  species: number
  startX: number
  startY: number
  waypointX: number
  waypointY: number
  exitX: number
  exitY: number
  size: number
  delay: number
  duration: number
  rotation: number
  midRotation: number
  endRotation: number
  flutter: number
  tint: string
}

function isLaptopMotionAvailable() {
  if (typeof window === 'undefined') return false
  // iPads with a paired trackpad can advertise a desktop-sized fine pointer.
  // Keep the effect out of touch tablets even in desktop browsing mode.
  const tablet = /iPad|iPhone|Android/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return !tablet && window.matchMedia(
    '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  ).matches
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
  const swarmTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastHover = useRef(0)
  const swarmSequence = useRef(0)
  const [swarm, setSwarm] = useState<{ sequence: number; moths: SwarmMoth[] } | null>(null)

  const releaseMoths = (dramatic = false) => {
    if (!isLaptopMotionAvailable()) return
    const illustration = footerRef.current?.querySelector<HTMLElement>('.cinematic-footer__illustration')
    if (!illustration) return
    const now = Date.now()
    if (!dramatic && now - lastHover.current < 8000) return
    lastHover.current = now

    const bounds = illustration.getBoundingClientRect()
    const width = window.innerWidth
    const height = window.innerHeight
    const centerX = bounds.left + bounds.width * 0.51
    const centerY = bounds.top + bounds.height * 0.49
    const count = dramatic ? 148 : 112
    // A reproducible little flock with uneven sizes, wing shapes and routes.
    // Every flight originates at the emblem then exits the entire viewport.
    let seed = (now ^ (dramatic ? 0x56a9bc : 0xc94d72)) >>> 0
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    const radius = Math.hypot(width, height)
    const ink = ['#b5aa99', '#c4b8a7', '#a79b89', '#d1c6b6', '#988978']
    const moths: SwarmMoth[] = Array.from({ length: count }, (_, id) => {
      // Spread through all directions, but don't form a mathematically even star.
      const direction = (id / count) * Math.PI * 2 + (random() - 0.5) * 1.4
      const reach = radius * (0.76 + random() * 0.48)
      const exitX = centerX + Math.cos(direction) * reach
      const exitY = centerY + Math.sin(direction) * reach
      const midway = 0.4 + random() * 0.25
      const sideDrift = (random() - 0.5) * Math.min(width, height) * 0.46
      return {
        id,
        species: Math.floor(random() * 3),
        startX: centerX + (random() - 0.5) * 95,
        startY: centerY + (random() - 0.5) * 104,
        waypointX: centerX + (exitX - centerX) * midway - Math.sin(direction) * sideDrift,
        waypointY: centerY + (exitY - centerY) * midway + Math.cos(direction) * sideDrift,
        exitX,
        exitY,
        size: Math.round((random() < 0.1 ? 65 : 28) + random() * (random() < 0.1 ? 52 : 49)),
        delay: Math.round(random() * (dramatic ? 1180 : 1550)),
        duration: Math.round(4200 + random() * 2200),
        rotation: Math.round((random() - 0.5) * 78),
        midRotation: Math.round((random() - 0.5) * 120),
        endRotation: Math.round((random() - 0.5) * 185),
        flutter: Math.round(140 + random() * 100),
        tint: ink[Math.floor(random() * ink.length)],
      }
    })

    if (swarmTimer.current) clearTimeout(swarmTimer.current)
    setSwarm({ sequence: ++swarmSequence.current, moths })
    swarmTimer.current = setTimeout(() => {
      setSwarm(null)
      swarmTimer.current = null
    }, 8250)
  }

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return
    const mq = window.matchMedia(
      '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    )
    const sync = () => footer.classList.toggle('cinematic-footer--swarm-ready', isLaptopMotionAvailable())
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      footer.classList.remove('cinematic-footer--swarm-ready')
      if (swarmTimer.current) clearTimeout(swarmTimer.current)
    }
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

  return (<>
    <footer ref={footerRef} className="cinematic-footer" aria-label="Closing credits and contact">
      <div className="cinematic-footer__masthead" aria-hidden="true">
        <span className="cinematic-footer__masthead-place">PARIS · FRANCE</span>
        {/* phones only: AFTER THE CREDITS takes PARIS · FRANCE's place on the line */}
        <span className="cinematic-footer__masthead-credits">AFTER THE CREDITS</span>
        <span>THE FINAL FRAME / XIII</span>
      </div>

      <div className="cinematic-footer__scene">
        <div
          className="cinematic-footer__illustration"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') releaseMoths()
          }}
        >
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
          <button
            className="cinematic-footer__moth-trigger"
            type="button"
            onClick={() => releaseMoths(true)}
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
    {swarm && typeof document !== 'undefined' && createPortal(
      <div className="cinematic-footer__swarm" key={swarm.sequence} aria-hidden="true">
        {swarm.moths.map((moth) => {
          const style = {
            '--swarm-start-x': `${moth.startX.toFixed(1)}px`,
            '--swarm-start-y': `${moth.startY.toFixed(1)}px`,
            '--swarm-mid-x': `${moth.waypointX.toFixed(1)}px`,
            '--swarm-mid-y': `${moth.waypointY.toFixed(1)}px`,
            '--swarm-exit-x': `${moth.exitX.toFixed(1)}px`,
            '--swarm-exit-y': `${moth.exitY.toFixed(1)}px`,
            '--swarm-size': `${moth.size}px`,
            '--swarm-delay': `${moth.delay}ms`,
            '--swarm-duration': `${moth.duration}ms`,
            '--swarm-rotation': `${moth.rotation}deg`,
            '--swarm-mid-rotation': `${moth.midRotation}deg`,
            '--swarm-end-rotation': `${moth.endRotation}deg`,
            '--swarm-flutter': `${moth.flutter}ms`,
            '--swarm-ink': moth.tint,
          } as CSSProperties
          return <span className="cinematic-footer__swarm-moth" style={style} key={moth.id}>
            <EngravedMoth species={moth.species} />
          </span>
        })}
      </div>,
      document.body
    )}
  </>)
}
