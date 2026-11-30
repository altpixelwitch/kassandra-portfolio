'use client'

import { useEffect, useRef } from 'react'

/**
 * The site's small animated cat-paw cursor. Uses the ten real frames from the
 * supplied Windows .ani cursor, converted to a compact 24x24 animated GIF.
 * A browser doesn't reliably animate .ani/.gif files used as CSS cursors, so
 * the animation follows the mouse in a pointer-events:none image instead.
 * Links and other interactive controls keep their original rose cursor.
 */
const CLASS_NAME = 'pink-paw-cursor-active'
const INTERACTIVE =
  'a, button, summary, [role="button"], [role="link"], label, input, textarea, select, [contenteditable], [role="textbox"], video[controls], iframe'

export default function AnimatedPawCursor() {
  const pawRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const paw = pawRef.current
    if (!paw) return

    const root = document.documentElement
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const eligible = () => fine.matches && !reduced.matches

    const hide = () => {
      paw.style.opacity = '0'
      root.classList.remove(CLASS_NAME)
    }

    const onMove = (event: PointerEvent) => {
      // Keep the opening KS XIII / ENTER screen clean. The paw belongs
      // inside the site and appears only once the entrance is dismissed.
      if (event.pointerType !== 'mouse' || !eligible() || document.querySelector('.garden')) {
        hide()
        return
      }

      // The pointer tip in this 24px image lies one pixel from its top-left.
      paw.style.transform = `translate3d(${event.clientX - 1}px, ${event.clientY}px, 0)`
      root.classList.add(CLASS_NAME)

      // No duplicate paw over the clickable rose or the text-entry cursor.
      const target = event.target instanceof Element ? event.target : null
      paw.style.opacity = target?.closest(INTERACTIVE) ? '0' : '1'
    }

    const onModeChange = () => {
      if (!eligible()) hide()
    }

    const onVisibilityChange = () => {
      if (document.hidden) hide()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', onVisibilityChange)
    fine.addEventListener('change', onModeChange)
    reduced.addEventListener('change', onModeChange)

    return () => {
      hide()
      window.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      fine.removeEventListener('change', onModeChange)
      reduced.removeEventListener('change', onModeChange)
    }
  }, [])

  return (
    // GIF animation runs in native image decoding, without any JS animation loop.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={pawRef}
      src="/cursors/pink-cat-paw.gif"
      alt=""
      aria-hidden="true"
      draggable={false}
      width={37}
      height={37}
      className="paw-cursor-animated"
    />
  )
}
