'use client'

import { useEffect, useRef } from 'react'

/* A quieter, more cinematic way to move down the pages (Emma's request).

   Gentle inertia: on computers with a mouse, a turn of the wheel glides the
   page to where the wheel would have taken it, easing in over a few frames
   instead of jumping. It only smooths the wheel: the distance is the same,
   trackpads, touch, the keyboard, links and the browser's own scrolling are
   left alone, and anything that scrolls inside the page (the menu) or a
   locked page (the opening, an open menu) scrolls as normal.

   The SCROLL cursor: while there is more of the page below, a small circle
   with the word SCROLL follows the mouse in place of the arrow. Over links,
   buttons and fields it steps aside so the usual cursor (the rose) shows,
   and it goes once the bottom of the page is reached.

   Neither runs for visitors who ask their device for less motion, and the
   cursor only appears on devices with a mouse. */

const EASE = 0.16 // share of the remaining distance covered each frame
const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, label, summary, video, [tabindex]:not([tabindex="-1"])'

/* A box inside the page that can still scroll the way the wheel is turning */
function scrollsInside(start: EventTarget | null, dy: number) {
  let el = start instanceof Element ? start : null
  while (el && el !== document.body && el !== document.documentElement) {
    const style = getComputedStyle(el)
    if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true
    }
    el = el.parentElement
  }
  return false
}

const pageLocked = () =>
  document.body.style.overflow === 'hidden' ||
  !!document.querySelector('.garden, .drawer-backdrop.is-open')

const moreBelow = () =>
  window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4

export default function CinematicScroll() {
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (calm.matches || !mouse.matches) return
    const root = document.documentElement
    const ring = ringRef.current

    /* ---------- gentle inertia for the wheel ---------- */
    let target = window.scrollY
    let current = window.scrollY
    let gliding = false
    let raf = 0
    let last = 0
    let lastFrame = 0

    const glide = (now: number) => {
      lastFrame = performance.now()
      const dt = last ? Math.min(3, (now - last) / 16.667) : 1
      last = now
      // someone scrolled another way (scroll bar, keys, a link): let them
      if (Math.abs(window.scrollY - Math.round(current)) > 3) {
        gliding = false
        last = 0
        raf = 0
        return
      }
      current += (target - current) * (1 - Math.pow(1 - EASE, dt))
      if (Math.abs(target - current) < 0.5) current = target
      window.scrollTo({ top: current, behavior: 'instant' })
      if (current !== target) raf = requestAnimationFrame(glide)
      else {
        gliding = false
        last = 0
        raf = 0
      }
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      // trackpads already glide by themselves: only smooth wheel-sized steps
      const line = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      const dy = event.deltaY * line
      if (event.deltaMode === 0 && Math.abs(dy) < 40) return
      if (pageLocked() || scrollsInside(event.target, dy)) return
      event.preventDefault()
      if (!gliding) {
        target = current = window.scrollY
        gliding = true
      }
      const max = root.scrollHeight - window.innerHeight
      target = Math.max(0, Math.min(max, target + dy))
      if (!raf) raf = requestAnimationFrame(glide)
      /* safety net: if the browser isn't drawing frames (a hidden or paused
         window), the wheel must still move the page, so jump straight there */
      const asked = performance.now()
      window.setTimeout(() => {
        if (gliding && lastFrame < asked) {
          cancelAnimationFrame(raf)
          raf = 0
          gliding = false
          last = 0
          current = target
          window.scrollTo({ top: target, behavior: 'instant' })
        }
      }, 150)
    }
    window.addEventListener('wheel', onWheel, { passive: false })

    /* ---------- the SCROLL cursor ---------- */
    let x = -200
    let y = -200
    let rx = -200
    let ry = -200
    let shown = false
    let overLink = false
    let inside = false
    let ringRaf = 0

    const update = () => {
      const want = inside && !overLink && !pageLocked() && moreBelow()
      if (want !== shown) {
        shown = want
        root.classList.toggle('is-scroll-cursor', want)
        ring?.classList.toggle('is-on', want)
      }
    }
    const follow = () => {
      ringRaf = 0
      rx += (x - rx) * 0.35
      ry += (y - ry) * 0.35
      if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.2) ringRaf = requestAnimationFrame(follow)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x = event.clientX
      y = event.clientY
      if (!inside) {
        inside = true
        rx = x
        ry = y
      }
      overLink = !!(event.target as Element | null)?.closest?.(INTERACTIVE)
      update()
      if (!ringRaf) ringRaf = requestAnimationFrame(follow)
    }
    const onLeave = () => {
      inside = false
      update()
    }
    const onScroll = () => update()

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('blur', onLeave)
    root.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(ringRaf)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('blur', onLeave)
      root.removeEventListener('pointerleave', onLeave)
      root.classList.remove('is-scroll-cursor')
    }
  }, [])

  return (
    <div ref={ringRef} className="scroll-cursor" aria-hidden="true">
      <span>Scroll</span>
    </div>
  )
}
