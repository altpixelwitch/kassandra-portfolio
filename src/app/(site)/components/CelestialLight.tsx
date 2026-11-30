'use client'

import { useEffect, useRef } from 'react'
import {
  CONSTELLATION_IS_STAR,
  CONSTELLATION_LINES,
  CONSTELLATION_POINTS,
  FILE_SIZE,
  MOON,
  STARS,
  SUN,
} from './celestial'

/* ------------------------------------------------------------------
   Light on the KS XIII logo's own sun, moon, stars and constellation, as
   if an old engraving were quietly coming alive. Nothing in the drawing
   moves: a canvas the exact size of the logo file sits over the image,
   soft light is painted at the measured positions in celestial.ts, and
   then everything outside the symbols' own pixels is cut away with
   ks-xiii-celestial-mask.png. So a highlight can only ever brighten a
   line Emma drew, at any size.

   - Stars: one or two at a time brighten and fade, at irregular moments.
   - Constellation: a faint glimmer travels along its real lines from one
     end to another, lighting each star as it passes. The most distinct effect.
   - Moon: now and then a silvery glimmer runs along its outer edge.
   - Sun: now and then a gentle warm radiance spreads from its disc to
     the tips of its rays.

   Only runs while the logo is on screen and the tab is visible. Reduced
   motion shows the logo still, with no light at all.
   ------------------------------------------------------------------ */

/* The KS XIII logo's mask; the emblem beside her name passes its own */
const MASK_SRC = '/images/ks-xiii-celestial-mask.png'

/* Lighter shades of the logo's own off-white (#b5aa99, hue 36°), so the
   light reads as the parchment catching it, never as a new colour: the
   stars a pale parchment, the moon a cooler silvery one, the sun a touch
   warmer, with no yellow, orange or gold in any of them */
const STARLIGHT = [221, 213, 200]
const MOONLIGHT = [214, 211, 205]
const SUNLIGHT = [221, 207, 188]

/* The canvas never needs more detail than the drawing's lines have */
const MAX_CANVAS = 1400
/* Below this width (CSS px) the logo is a small mark: fewer, softer effects */
const FULL_FROM = 320

/* Each mask is loaded once and shared by every logo that uses it */
const masks = new Map<string, { image: HTMLImageElement | null; ready: Promise<HTMLImageElement> }>()
function loadMask(src: string) {
  let entry = masks.get(src)
  if (!entry) {
    const e: { image: HTMLImageElement | null; ready: Promise<HTMLImageElement> } = {
      image: null,
      ready: new Promise((resolve, reject) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => {
          e.image = img
          resolve(img)
        }
        img.onerror = reject
        img.src = src
      }),
    }
    masks.set(src, (entry = e))
  }
  return entry
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
/* Rises and falls smoothly to nothing at both ends */
const swell = (p: number) => (p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p) ** 2)
const easeOut = (p: number) => 1 - (1 - p) ** 3

/* ---------- The constellation as a set of paths ---------- */
const neighbours: number[][] = CONSTELLATION_POINTS.map(() => [])
for (const [a, b] of CONSTELLATION_LINES) {
  neighbours[a].push(b)
  neighbours[b].push(a)
}
const ends = neighbours.flatMap((n, i) => (n.length === 1 ? [i] : []))
const CONST_BOX = (() => {
  const xs = CONSTELLATION_POINTS.map((p) => p[0])
  const ys = CONSTELLATION_POINTS.map((p) => p[1])
  const pad = 24
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad]
})()

/* The only route along the lines from one star to another (the figure has
   no loops, so there is exactly one) */
function route(from: number, to: number) {
  const prev = new Map<number, number>([[from, -1]])
  const queue = [from]
  while (queue.length) {
    const at = queue.shift()!
    if (at === to) break
    for (const n of neighbours[at])
      if (!prev.has(n)) {
        prev.set(n, at)
        queue.push(n)
      }
  }
  const path: number[] = []
  for (let at = to; at !== -1; at = prev.get(at)!) path.unshift(at)
  return path
}

type Trace = { pts: number[]; cum: number[]; total: number; start: number }
function newTrace(now: number): Trace {
  /* a journey between two ends of the figure, long enough to read as a
     path across the sky rather than a flicker */
  let path: number[] = []
  for (let tries = 0; tries < 20; tries++) {
    const a = ends[Math.floor(Math.random() * ends.length)]
    const b = ends[Math.floor(Math.random() * ends.length)]
    if (a === b) continue
    path = route(a, b)
    if (path.length >= 6) break
  }
  const cum = [0]
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = CONSTELLATION_POINTS[path[i - 1]]
    const [x1, y1] = CONSTELLATION_POINTS[path[i]]
    cum.push(cum[i - 1] + Math.hypot(x1 - x0, y1 - y0))
  }
  return { pts: path, cum, total: cum[cum.length - 1], start: now }
}

/* ---------- The light, as a small scheduler ---------- */
type Twinkle = { star: number; start: number; dur: number; peak: number }

function createSky(full: boolean) {
  const nextStar = STARS.map(() => rand(0.4, 6))
  const twinkles: Twinkle[] = []
  let trace: Trace | null = null
  let nextTrace = rand(1.5, 3.5)
  let moonAt: number | null = null
  let nextMoon = rand(6, 9)
  let sunAt: number | null = null
  let nextSun = rand(3.5, 6.5)

  const SPEED = full ? 150 : 190 // file pixels per second along the lines
  const MOON_DUR = 2.6
  const SUN_DUR = 3.2
  const maxTwinkles = full ? 2 : 1

  return {
    step(now: number) {
      for (let i = twinkles.length - 1; i >= 0; i--)
        if (now > twinkles[i].start + twinkles[i].dur) twinkles.splice(i, 1)
      STARS.forEach((_, i) => {
        if (now < nextStar[i]) return
        if (twinkles.length >= maxTwinkles || twinkles.some((t) => t.star === i)) {
          nextStar[i] = now + rand(0.6, 1.8) // wait its turn, so they never flash together
          return
        }
        const dur = rand(1.5, 2.6)
        twinkles.push({ star: i, start: now, dur, peak: rand(0.5, 0.85) })
        nextStar[i] = now + dur + rand(3, 10)
      })
      if (trace && now > trace.start + trace.total / SPEED + 1.6) trace = null
      if (!trace && now >= nextTrace) {
        trace = newTrace(now)
        nextTrace = now + trace.total / SPEED + rand(5, 10)
      }
      if (moonAt !== null && now > moonAt + MOON_DUR) moonAt = null
      if (sunAt !== null && now > sunAt + SUN_DUR) sunAt = null
      /* the sun and moon take turns, never together */
      if (moonAt === null && now >= nextMoon) {
        if (sunAt === null) {
          moonAt = now
          nextMoon = now + rand(11, 19)
        } else nextMoon = now + 1.5
      }
      if (sunAt === null && now >= nextSun) {
        if (moonAt === null) {
          sunAt = now
          nextSun = now + rand(12, 20)
        } else nextSun = now + 1.5
      }
    },

    /* Paints this moment's light, in the logo file's own coordinates.
       Returns false when nothing at all is lit. */
    paint(g: CanvasRenderingContext2D, now: number) {
      let lit = false
      const glow = (x: number, y: number, r: number, c: number[], a: number) => {
        if (a <= 0.003 || r <= 0) return
        lit = true
        const grad = g.createRadialGradient(x, y, 0, x, y, r)
        grad.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`)
        grad.addColorStop(0.55, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.7})`)
        grad.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`)
        g.fillStyle = grad
        g.fillRect(x - r, y - r, r * 2, r * 2)
      }

      for (const t of twinkles) {
        const p = (now - t.start) / t.dur
        const s = STARS[t.star]
        const a = swell(p) * t.peak
        glow(s.x, s.y, s.r * 1.08, STARLIGHT, a)
        /* the heart of the star a little brighter, as real ones are */
        glow(s.x, s.y, s.r * 0.35, STARLIGHT, a * 0.5)
      }

      if (trace) {
        const travelled = (now - trace.start) * SPEED
        const whole = swell(Math.min(1, Math.max(0, travelled / (trace.total + SPEED * 1.6))))
        /* the whole figure warms faintly while the glimmer is on it */
        if (whole > 0.003) {
          lit = true
          g.fillStyle = `rgba(${STARLIGHT[0]},${STARLIGHT[1]},${STARLIGHT[2]},${(full ? 0.16 : 0.3) * whole})`
          g.fillRect(CONST_BOX[0], CONST_BOX[1], CONST_BOX[2] - CONST_BOX[0], CONST_BOX[3] - CONST_BOX[1])
        }
        /* the glimmer itself, on the line */
        if (travelled <= trace.total) {
          let i = 1
          while (i < trace.cum.length - 1 && trace.cum[i] < travelled) i++
          const f = (travelled - trace.cum[i - 1]) / (trace.cum[i] - trace.cum[i - 1] || 1)
          const [x0, y0] = CONSTELLATION_POINTS[trace.pts[i - 1]]
          const [x1, y1] = CONSTELLATION_POINTS[trace.pts[i]]
          const fadeIn = Math.min(1, travelled / 60)
          glow(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, full ? 30 : 46, STARLIGHT, 0.9 * fadeIn)
        }
        /* each star lights as the glimmer reaches it, then slowly settles */
        trace.pts.forEach((pt, k) => {
          if (!CONSTELLATION_IS_STAR[pt]) return
          const since = (travelled - trace!.cum[k]) / SPEED
          if (since < -0.15 || since > 1.6) return
          const a = since < 0 ? (since + 0.15) / 0.15 : 1 - easeOut(since / 1.6) * 0.999
          const [x, y] = CONSTELLATION_POINTS[pt]
          glow(x, y, 22, STARLIGHT, 0.85 * Math.max(0, a))
        })
      }

      if (moonAt !== null) {
        const p = (now - moonAt) / MOON_DUR
        /* from the upper horn, round the outer edge, to the lower horn */
        const deg = MOON.to - (MOON.to - MOON.from) * easeOut(Math.min(1, p * 1.05))
        const rad = (deg * Math.PI) / 180
        const r = MOON.r - 14
        glow(MOON.x + Math.cos(rad) * r, MOON.y + Math.sin(rad) * r, 46, MOONLIGHT, 0.85 * swell(p))
        glow(MOON.x - 30, MOON.y, 110, MOONLIGHT, 0.22 * swell(p))
      }

      if (sunAt !== null) {
        const p = (now - sunAt) / SUN_DUR
        /* spreading from the disc out to the tips of the rays */
        const reach = SUN.disc * 0.6 + (SUN.rays * 1.08 - SUN.disc * 0.6) * easeOut(Math.min(1, p * 1.6))
        glow(SUN.x, SUN.y, reach, SUNLIGHT, 0.8 * swell(p))
      }
      return lit
    },
  }
}

export default function CelestialLight({
  className = '',
  active = true,
  mask: maskSrc = MASK_SRC,
}: {
  className?: string
  /* the picture of exactly this logo's sun, moon, stars and constellation */
  mask?: string
  /* false fades the light out and stops it (the opening, once Enter is pressed) */
  active?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  const wakeRef = useRef<() => void>(() => {})

  useEffect(() => {
    activeRef.current = active
    wakeRef.current()
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const g = canvas.getContext('2d')
    if (!g) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    let visible = false
    let raf = 0
    let last = 0
    let clock = 0 // seconds of running time; it stands still while paused
    let full = true
    let sky = createSky(full)
    let blank = true
    let stopTimer = 0

    const resize = () => {
      const w = canvas.clientWidth
      if (!w) return
      const px = Math.min(MAX_CANVAS, Math.round(w * (window.devicePixelRatio || 1)))
      if (canvas.width !== px) {
        canvas.width = px
        canvas.height = px
        blank = false
      }
      const nowFull = w >= FULL_FROM
      if (nowFull !== full) {
        full = nowFull
        sky = createSky(full)
      }
    }

    const clear = () => {
      if (blank) return
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, canvas.width, canvas.height)
      blank = true
    }

    const frame = (t: number) => {
      raf = 0
      if (!running()) return
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 0
      last = t
      clock += dt
      sky.step(clock)
      const mask = loadMask(maskSrc).image
      if (mask && canvas.width) {
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.globalCompositeOperation = 'source-over'
        g.clearRect(0, 0, canvas.width, canvas.height)
        const k = canvas.width / FILE_SIZE
        g.setTransform(k, 0, 0, k, 0, 0)
        const lit = sky.paint(g, clock)
        g.setTransform(1, 0, 0, 1, 0, 0)
        if (lit) {
          /* keep the light only where the symbols themselves are drawn */
          g.globalCompositeOperation = 'destination-in'
          g.drawImage(mask, 0, 0, canvas.width, canvas.height)
          g.globalCompositeOperation = 'source-over'
        }
        blank = !lit
      }
      raf = requestAnimationFrame(frame)
    }

    const running = () => visible && activeRef.current && !document.hidden && !reduce.matches

    const update = () => {
      window.clearTimeout(stopTimer)
      canvas.classList.toggle('is-off', !activeRef.current)
      if (running()) {
        if (!raf) {
          last = 0
          raf = requestAnimationFrame(frame)
        }
      } else {
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        /* once switched off, let it fade (styles.css), then clear it */
        if (!activeRef.current || reduce.matches) stopTimer = window.setTimeout(clear, 400)
      }
    }
    wakeRef.current = update

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) loadMask(maskSrc).ready.then(update, () => {})
      update()
    })
    io.observe(canvas)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    document.addEventListener('visibilitychange', update)
    reduce.addEventListener('change', update)

    return () => {
      wakeRef.current = () => {}
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', update)
      reduce.removeEventListener('change', update)
      window.clearTimeout(stopTimer)
      if (raf) cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={canvasRef} className={`celestial-light ${className}`.trim()} aria-hidden="true" />
}
