'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useSocialLinks } from './SiteBasics'
import { navigateHome } from './homeNavigation'

/* The final screen is its own closing-credit scene. The original KS XIII
   illustration is used untouched; only its surroundings animate. */
/* The supplied Canva moth, cropped and downsampled from the uploaded PNG.
   Only its original alpha channel is used; no new illustration is drawn.
   Three clipped layers keep the body steady while the wings flutter. */
const mothMask = 'url("data:image/png;base64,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")'
const mothLayer: CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'block',
  backgroundColor: 'var(--bone, #b5aa99)',
  maskImage: mothMask,
  WebkitMaskImage: mothMask,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
}

function EngravedMoth() {
  return (
    <span aria-hidden="true" style={{ display: 'block', position: 'relative', width: '100%', aspectRatio: '224 / 128' }}>
      <span className="cinematic-footer__moth-wing--left" style={{
        ...mothLayer, transformOrigin: '43% 42%',
        clipPath: 'polygon(0 0, 25% 0, 43% 34%, 42% 72%, 35% 100%, 0 100%)',
      }} />
      <span className="cinematic-footer__moth-wing--right" style={{
        ...mothLayer, transformOrigin: '57% 42%',
        clipPath: 'polygon(75% 0, 100% 0, 100% 100%, 65% 100%, 58% 72%, 57% 34%)',
      }} />
      <span style={{
        ...mothLayer,
        clipPath: 'polygon(25% 0, 75% 0, 57% 34%, 58% 72%, 65% 100%, 35% 100%, 42% 72%, 43% 34%)',
      }} />
    </span>
  )
}

type SwarmMoth = {
  id: number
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

function isPhoneMotionAvailable() {
  if (typeof window === 'undefined') return false
  const ua = navigator.userAgent
  const phone = /iPhone|iPod|Windows Phone/i.test(ua) || (/Android/i.test(ua) && /Mobile/i.test(ua))
  return phone && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
}

const legalLinks = [
  ['Privacy', '/privacy'],
  ['Cookies', '/cookies'],
  ['Terms', '/terms'],
  ['Copyright', '/copyright'],
  ['Accessibility', '/accessibility'],
] as const

export default function HomepageFooter({ contactEmail }: { contactEmail?: string | null }) {
  const socialLinks = useSocialLinks()
  const footerRef = useRef<HTMLElement>(null)
  const swarmTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const swarmSequence = useRef(0)
  const [swarm, setSwarm] = useState<{ sequence: number; moths: SwarmMoth[]; phone: boolean } | null>(null)

  const releaseMoths = (dramatic = false) => {
    const phone = isPhoneMotionAvailable()
    if (!isLaptopMotionAvailable() && !(phone && dramatic)) return
    const illustration = footerRef.current?.querySelector<HTMLElement>(phone ? '.cinematic-footer__illustration' : '.cinematic-footer__crest')
    if (!illustration) return
    const now = Date.now()

    const bounds = illustration.getBoundingClientRect()
    const width = window.innerWidth
    const height = window.innerHeight
    const centerX = bounds.left + bounds.width * (phone ? 0.51 : 0.50)
    const centerY = bounds.top + bounds.height * (phone ? 0.49 : 0.43)
    const count = phone ? 50 : dramatic ? 148 : 112
    // A reproducible little flock with uneven sizes and routes.
    // Every flight originates at the emblem then exits the entire viewport.
    let seed = (now ^ (dramatic ? 0x56a9bc : 0xc94d72)) >>> 0
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    const radius = Math.hypot(width, height)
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
        startX: centerX + (random() - 0.5) * (phone ? 95 : 18),
        startY: centerY + (random() - 0.5) * (phone ? 104 : 18),
        waypointX: centerX + (exitX - centerX) * midway - Math.sin(direction) * sideDrift,
        waypointY: centerY + (exitY - centerY) * midway + Math.cos(direction) * sideDrift,
        exitX,
        exitY,
        size: Math.round(((random() < 0.1 ? 65 : 28) + random() * (random() < 0.1 ? 52 : 49)) * (phone ? 0.55 : 1)),
        delay: Math.round(random() * (dramatic ? 1180 : 1550)),
        duration: Math.round(phone ? 4200 + random() * 2200 : 6500 + random() * 2000),
        rotation: Math.round((random() - 0.5) * 78),
        midRotation: Math.round((random() - 0.5) * 120),
        endRotation: Math.round((random() - 0.5) * 185),
        flutter: Math.round(140 + random() * 100),
      }
    })

    if (swarmTimer.current) clearTimeout(swarmTimer.current)
    setSwarm({ sequence: ++swarmSequence.current, moths, phone })
    swarmTimer.current = setTimeout(() => {
      setSwarm(null)
      swarmTimer.current = null
    }, phone ? 8250 : 9900)
  }

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return
    const mq = window.matchMedia(
      '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    )
    const reduced = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const sync = () => {
      footer.classList.toggle('cinematic-footer--swarm-ready', isLaptopMotionAvailable())
      footer.classList.toggle('cinematic-footer--phone-swarm-ready', isPhoneMotionAvailable())
      if (!isLaptopMotionAvailable() && !isPhoneMotionAvailable()) setSwarm(null)
    }
    sync()
    mq.addEventListener('change', sync)
    reduced.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      reduced.removeEventListener('change', sync)
      footer.classList.remove('cinematic-footer--phone-swarm-ready')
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
    let releaseTimer: ReturnType<typeof setTimeout> | undefined
    let repeatTimer: ReturnType<typeof setInterval> | undefined
    footer.classList.add('cinematic-footer--waiting')
    const inFooter = () => {
      if (!isLaptopMotionAvailable() || document.hidden) return false
      const box = footer.getBoundingClientRect()
      const rect = footer.querySelector<HTMLElement>('.cinematic-footer__crest')?.getBoundingClientRect()
      const origin = rect ? rect.top + rect.height * 0.43 : -1
      return box.top <= window.innerHeight * 0.85
        && box.bottom >= window.innerHeight * 0.15
        && Number.parseFloat(getComputedStyle(footer).opacity) >= 0.28
        && origin > 0 && origin < window.innerHeight
    }
    const stopLoop = () => {
      if (releaseTimer !== undefined) clearTimeout(releaseTimer)
      if (repeatTimer !== undefined) clearInterval(repeatTimer)
      releaseTimer = undefined
      repeatTimer = undefined
    }
    const burst = () => {
      if (inFooter()) releaseMoths(true)
      else stopLoop()
    }
    const check = () => {
      frame = 0
      if (!finished) {
        const box = footer.getBoundingClientRect()
        if (box.top > window.innerHeight * 0.85 || box.bottom < window.innerHeight * 0.15) return
        if (Number.parseFloat(getComputedStyle(footer).opacity) < 0.28) return
        finished = true
        footer.classList.remove('cinematic-footer--waiting')
        footer.classList.add('cinematic-footer--entered')
      }
      if (!inFooter()) {
        stopLoop()
        return
      }
      if (releaseTimer !== undefined || repeatTimer !== undefined) return
      releaseTimer = setTimeout(() => {
        releaseTimer = undefined
        if (!inFooter()) return
        burst()
        repeatTimer = setInterval(burst, 10000)
      }, 850)
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', request)
    const observer = new IntersectionObserver(request, { threshold: [0, 0.15, 0.5, 1] })
    observer.observe(footer)
    // The sticky footer fades in after scrolling has stopped. Intersection
    // alone cannot detect opacity changes, so keep checking through the fade.
    const visibilityTimer = setInterval(request, 200)
    request()
    return () => {
      cancelAnimationFrame(frame)
      stopLoop()
      observer.disconnect()
      clearInterval(visibilityTimer)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', request)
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
        >
          <span className="cinematic-footer__engraving cinematic-footer__engraving--left" aria-hidden="true" />
          <span className="cinematic-footer__engraving cinematic-footer__engraving--right" aria-hidden="true" />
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
            onClick={() => { if (isPhoneMotionAvailable()) releaseMoths(true) }}
            aria-label="Release the illustrated moths"
          />
          <button className="cinematic-footer__phone-tap" type="button" onClick={() => releaseMoths(true)} aria-label="Tap to release the moths">TAP ME</button>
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
      <div className={`cinematic-footer__swarm${swarm.phone ? ' cinematic-footer__swarm--phone' : ''}`} key={swarm.sequence} aria-hidden="true">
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
          } as CSSProperties
          return <span className="cinematic-footer__swarm-moth" style={style} key={moth.id}>
            <EngravedMoth />
          </span>
        })}
      </div>,
      document.body
    )}
  </>)
}
