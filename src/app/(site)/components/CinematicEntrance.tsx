'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import CelestialLight from './CelestialLight'
import {
  COVER_END,
  END,
  HOLD,
  createPainter,
  prepareArt,
  growGarden,
  seedsFromLogo,
} from './garden'

type CinematicEntranceProps = {
  onComplete: () => void
}

/* ------------------------------------------------------------------
   The opening screen.

   Before Enter: the KS XIII logo, exactly as drawn (the PNG as supplied,
   never redrawn or recoloured), floating almost imperceptibly on warm
   black, with a small Enter beneath it. Nothing else.

   After Enter: vines grow out of the sprigs drawn in the logo and spread
   across the screen, while a carpet of leaves and oxblood roses blooms
   outward behind them until every pixel is covered, closing over the logo
   last. The vegetation holds for a moment, then un-grows the way it grew:
   the roses and leaves close and shrink away from the edges inwards and the
   vines draw back, uncovering the homepage, which has been loading
   underneath all along. The logo does not come back.

   The drawing and timing live in garden.ts. Visitors who prefer reduced
   motion go straight in. There is no Skip: at Emma's request the opening
   always plays through (it lasts about six seconds).
   ------------------------------------------------------------------ */

/* Emma's 4000 × 4000 logo, plus the same drawing scaled down (and nothing
   else changed) so phones don't download the full file. The browser picks the
   smallest copy that is still sharp on the screen in front of it. */
const LOGO_SRC = '/images/ks-xiii-logo-2000.png'
const LOGO_SRCSET = [
  '/images/ks-xiii-logo-1400.png 1400w',
  '/images/ks-xiii-logo-2000.png 2000w',
  '/images/ks-xiii-logo-2800.png 2800w',
  '/images/ks-xiii-logo.png 4000w',
].join(', ')
/* Matches the logo's width in styles.css (.garden__logo) */
const LOGO_SIZES = 'min(130vw, 62vh, 1400px)'

export default function CinematicEntrance({ onComplete }: CinematicEntranceProps) {
  const [phase, setPhase] = useState<'idle' | 'growing' | 'revealing'>('idle')
  const [logoReady, setLogoReady] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const logoRef = useRef<HTMLImageElement>(null)
  const enterButtonRef = useRef<HTMLButtonElement>(null)
  const plantsRef = useRef<HTMLDivElement>(null)
  const groundRef = useRef<HTMLCanvasElement>(null)
  const settledRef = useRef<HTMLCanvasElement>(null)
  const carpetRef = useRef<HTMLCanvasElement>(null)
  const vinesRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number | null>(null)
  const doneRef = useRef(false)

  useEffect(() => {
    /* ready the flower pictures while the visitor looks at the logo */
    prepareArt()
    /* The logo may already be in the cache before React attaches onLoad */
    if (logoRef.current?.complete) setLogoReady(true)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      // The entrance has left the screen: restore the hand cursor.
      document.documentElement.classList.remove('garden-cursor-hidden')
    }
  }, [])

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    /* the homepage is showing: SiteMusic fades the music in */
    window.dispatchEvent(new Event('kss:entered'))
    onComplete()
    requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }))
  }

  const enterSite = () => {
    if (phase !== 'idle') return
    /* this click is what lets the browser play sound later: SiteMusic
       readies the music now, silently, for after the opening */
    window.dispatchEvent(new Event('kss:enter'))
    // Hide the hand and its decorative trail immediately when ENTER is clicked.
    // It returns only after the final flowers vanish and this screen unmounts.
    document.documentElement.classList.add('garden-cursor-hidden')
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    setPhase('growing')
  }

  const started = phase !== 'idle'

  /* Once Enter is pressed and hidden, keep keyboard focus on the opening
     itself rather than on a button that has gone */
  useEffect(() => {
    if (started) sectionRef.current?.focus({ preventScroll: true })
  }, [started])

  /* Runs once, when Enter is pressed. Moving on to 'revealing' doesn't restart it. */
  useLayoutEffect(() => {
    if (!started) return
    const ground = groundRef.current
    const settled = settledRef.current
    const carpet = carpetRef.current
    const vines = vinesRef.current
    const plants = plantsRef.current
    const logo = logoRef.current
    const section = sectionRef.current
    if (!ground || !settled || !carpet || !vines || !plants || !logo || !section) {
      finish()
      return
    }

    let painter: ReturnType<typeof createPainter> = null
    let lastClock = -1

    /* Lays the garden out for the screen as it is now. It runs again if the
       screen is resized or turned mid-way, and carries on from the same moment. */
    const setup = () => {
      const box = section.getBoundingClientRect()
      const w = Math.max(1, Math.round(box.width))
      const h = Math.max(1, Math.round(box.height))
      /* The flowers are soft painted shapes, so 1.5× sharpness looks the same as
         a phone's full 3× while giving the browser four times fewer pixels to
         move every frame, which is what kept the opening from running smoothly */
      const dpr = window.matchMedia('(max-width: 899px), (orientation: portrait)').matches
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.5)
      for (const c of [ground, settled, carpet, vines]) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      }
      const r = logo.getBoundingClientRect()
      const { seeds, oval } = seedsFromLogo({
        left: r.left - box.left,
        top: r.top - box.top,
        width: r.width,
        height: r.height,
      })
      painter = createPainter(ground, settled, carpet, vines, growGarden(seeds, oval, w, h), w, h, dpr)
      lastClock = -1
    }
    setup()
    if (!painter) {
      finish()
      return
    }

    let resizeFrame = 0
    const onResize = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(setup)
    }
    window.addEventListener('resize', onResize)

    const revealAt = COVER_END + HOLD
    let revealing = false
    const t0 = performance.now()
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      /* once everything has bloomed the picture is still, so stop repainting it
         until the reveal, when the garden starts closing up again */
      const clock = t < revealAt ? Math.min(t, COVER_END + 0.05) : Math.min(t, END)
      if (clock !== lastClock) {
        painter?.paint(clock)
        lastClock = clock
      }
      if (t >= revealAt) {
        if (!revealing) {
          revealing = true
          /* the screen is fully covered now, so the black and the logo can go */
          setPhase('revealing')
        }
      }
      if (t >= END) {
        finish()
        return
      }
      rafRef.current = requestAnimationFrame(frame)
    }
    rafRef.current = requestAnimationFrame(frame)

    /* If the tab is hidden and frames stop, still let the visitor in */
    const safety = window.setTimeout(finish, (END + 3) * 1000)
    return () => {
      window.clearTimeout(safety)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(resizeFrame)
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started])

  return (
    <section
      ref={sectionRef}
      className={`garden ${started ? 'is-growing' : ''} ${phase === 'revealing' ? 'is-revealing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Enter Kassandra Stanley Shostle's portfolio"
      tabIndex={-1}
    >
      <div className="garden__layer">
        <div className="garden__inner">
          {/* The logo exactly as supplied: no resizing service, no recolouring */}
          <span className="garden__float">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={logoRef}
              alt="Kassandra Stanley Shostle"
              className={`garden__logo notranslate ${logoReady ? 'is-ready' : ''}`}
              decoding="async"
              draggable={false}
              fetchPriority="high"
              height={4000}
              onLoad={() => setLogoReady(true)}
              sizes={LOGO_SIZES}
              src={LOGO_SRC}
              srcSet={LOGO_SRCSET}
              translate="no"
              width={4000}
            />
            {/* light on the logo's own sun, moon and stars, until Enter is pressed */}
            <CelestialLight className="garden__light" active={logoReady && !started} />
          </span>

          {/* Stays in place once pressed (just hidden), so the logo never shifts */}
          <button
            ref={enterButtonRef}
            type="button"
            className="garden__enter"
            onClick={enterSite}
            disabled={started}
            aria-hidden={started}
          >
            Enter
          </button>
        </div>

        <div ref={plantsRef} className="garden__plants" aria-hidden="true">
          {/* bottom to top: foliage ground, vines, settled flowers, opening flowers,
              so the vines pass behind the roses rather than across them */}
          <canvas ref={groundRef} className="garden__canvas" />
          <canvas ref={vinesRef} className="garden__canvas" />
          <canvas ref={settledRef} className="garden__canvas" />
          <canvas ref={carpetRef} className="garden__canvas" />
        </div>
      </div>
    </section>
  )
}
