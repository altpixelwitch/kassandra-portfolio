'use client'

import { useEffect, useRef } from 'react'

/* A quieter, more cinematic way to move down the pages (Emma's request).

   Gentle inertia: on computers with a mouse, a turn of the wheel glides the
   page to where the wheel would have taken it, easing in over a few frames
   instead of jumping. It only smooths the wheel: the distance is the same,
   trackpads, touch, the keyboard, links and the browser's own scrolling are
   left alone, and anything that scrolls inside the page (the menu) or a
   locked page (the opening, an open menu) scrolls as normal.

   The glove: wherever the page can scroll, the mouse pointer is an open
   cartoon glove (public/cursors), with a small SCROLL label beside it while
   there is more below. Click and hold to close the glove and drag the page
   up or down. Over links and buttons the usual cursor (the rose) shows, and
   over words the plain arrow does, so text can still be selected by
   dragging. The label hides while the page is moving.

   None of this runs for visitors who ask their device for less motion, and
   the glove only appears on devices with a mouse. */

const EASE = 0.16 // share of the remaining distance the wheel glide covers each frame
const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, label, summary, video[controls], [contenteditable="true"], [tabindex]:not([tabindex="-1"]), .scroll-line'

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

/* Is the pointer over actual letters (so a drag there should select text)? */
function overText(x: number, y: number) {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
  }
  let node: Node | null = null
  let offset = 0
  if (doc.caretPositionFromPoint) {
    const pos = doc.caretPositionFromPoint(x, y)
    if (pos) {
      node = pos.offsetNode
      offset = pos.offset
    }
  } else if (document.caretRangeFromPoint) {
    const range = document.caretRangeFromPoint(x, y)
    if (range) {
      node = range.startContainer
      offset = range.startOffset
    }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return false
  const parent = node.parentElement
  if (!parent || getComputedStyle(parent).userSelect === 'none') return false
  // the caret lands on the nearest letter: only count it if a letter is under the pointer
  const range = document.createRange()
  const length = node.textContent.length
  for (const start of [Math.max(0, offset - 1), offset]) {
    if (start >= length) continue
    range.setStart(node, start)
    range.setEnd(node, start + 1)
    for (const rect of range.getClientRects()) {
      if (x >= rect.left - 2 && x <= rect.right + 2 && y >= rect.top && y <= rect.bottom) return true
    }
  }
  return false
}

const pageLocked = () =>
  document.body.style.overflow === 'hidden' ||
  !!document.querySelector('.garden, .drawer-backdrop.is-open')

// a page that fits on one screen asks for no scroll hand (the About page,
// marked data-no-scroll-cursor, Emma's request)
const canScroll = () =>
  !document.querySelector('[data-no-scroll-cursor]') &&
  document.documentElement.scrollHeight > window.innerHeight + 4

const moreBelow = () =>
  window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4

export default function CinematicScroll() {
  const labelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (calm.matches || !mouse.matches) return
    const root = document.documentElement
    const label = labelRef.current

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
      // someone scrolled another way (keys, a link, a drag): let them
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

    /* ---------- the same glide for the arrow keys (Emma) ----------
       A tap moves a short step; holding the key down moves the page at a
       steady, unhurried pace instead of racing, because the glide is never
       allowed to fall more than a step behind. Page Down and the space bar
       glide most of a screen. Typing in a field is left alone. */
    const ARROW_STEP = 80
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const el = event.target as HTMLElement | null
      if (el?.closest?.('input, textarea, select, [contenteditable="true"], [role="slider"]')) return
      const page = window.innerHeight * 0.85
      const step =
        event.key === 'ArrowDown' ? ARROW_STEP
        : event.key === 'ArrowUp' ? -ARROW_STEP
        : event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey) ? page
        : event.key === 'PageUp' || (event.key === ' ' && event.shiftKey) ? -page
        : 0
      if (!step || pageLocked() || scrollsInside(el, step)) return
      event.preventDefault()
      if (!gliding) {
        target = current = window.scrollY
        gliding = true
      }
      const lead = Math.abs(step) === ARROW_STEP ? ARROW_STEP * 1.2 : page
      const max = root.scrollHeight - window.innerHeight
      const ahead = Math.max(-lead, Math.min(lead, target + step - current))
      target = Math.max(0, Math.min(max, current + ahead))
      if (!raf) raf = requestAnimationFrame(glide)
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
    window.addEventListener('keydown', onKey)

    /* ---------- the glove, its label, and dragging ---------- */
    let x = -200
    let y = -200
    let inside = false
    let overLink = false
    let onWords = false
    let dragging = false
    let dragFromY = 0
    let dragFromScroll = 0
    let moving = false
    let settle = 0
    let textCheck = 0

    const update = () => {
      const glove = inside && !overLink && !onWords && !pageLocked() && canScroll()
      root.classList.toggle('is-glove', glove || dragging)
      // the trail's dot steps aside while the glove shows (SmoothCursor reads this)
      root.classList.toggle('is-scroll-cursor', glove || dragging)
      const showLabel = glove && !dragging && !moving && moreBelow()
      label?.classList.toggle('is-on', showLabel)
    }
    const place = () => {
      if (label) label.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x = event.clientX
      y = event.clientY
      inside = true
      place()
      if (dragging) {
        window.scrollTo({ top: dragFromScroll - (y - dragFromY), behavior: 'instant' })
        return
      }
      overLink = !!(event.target as Element | null)?.closest?.(INTERACTIVE)
      // whether the pointer is over letters only needs checking a few times a second
      const now = performance.now()
      if (now - textCheck > 50) {
        textCheck = now
        onWords = !overLink && overText(x, y)
      }
      update()
    }

    const endDrag = () => {
      if (!dragging) return
      dragging = false
      root.classList.remove('is-grabbing')
      update()
    }
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      if (!root.classList.contains('is-glove') || pageLocked()) return
      // stop the browser starting a text selection or dragging an image
      event.preventDefault()
      gliding = false
      dragging = true
      dragFromY = event.clientY
      dragFromScroll = window.scrollY
      root.classList.add('is-grabbing')
      update()
    }

    const onLeave = () => {
      inside = false
      endDrag()
      update()
    }
    const onScroll = () => {
      // the label hides while the page moves, and returns once it settles
      moving = true
      window.clearTimeout(settle)
      settle = window.setTimeout(() => {
        moving = false
        update()
      }, 450)
      update()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('blur', onLeave)
    root.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(settle)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
      window.removeEventListener('blur', onLeave)
      root.removeEventListener('pointerleave', onLeave)
      root.classList.remove('is-glove', 'is-grabbing', 'is-scroll-cursor')
    }
  }, [])

  return (
    <div ref={labelRef} className="scroll-label" aria-hidden="true">
      Scroll
    </div>
  )
}
