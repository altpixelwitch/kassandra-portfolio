'use client'

import { useEffect, useRef } from 'react'

/* The scroll bar (Emma's request): no ordinary bar, just a thin jade line.
   Normally it runs down the right-hand edge and shows where you are on the
   page. Wherever the homepage moves sideways (her portrait giving way to
   her words, Festivals giving way to News) it moves to the bottom edge and
   shows how far across you are instead. It never catches the mouse, and it
   is hidden on a page that has nothing to scroll. */
export default function ScrollLine() {
  const upRef = useRef<HTMLDivElement>(null)
  const acrossRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const up = upRef.current
    const across = acrossRef.current
    if (!up || !across) return
    const upThumb = up.firstElementChild as HTMLElement
    const acrossThumb = across.firstElementChild as HTMLElement
    let frame = 0

    const draw = () => {
      frame = 0
      const root = document.documentElement
      const vh = window.innerHeight
      const total = root.scrollHeight
      const still = total <= vh + 4 || Boolean(document.querySelector('[data-no-scroll-cursor]'))

      // sideways stretches of the homepage, and how far across each is
      let sideways: number | null = null
      const about = document.querySelector<HTMLElement>('.about-scene.is-sideways')
      if (about && about.getBoundingClientRect().top <= 0 && !about.classList.contains('is-gone')) {
        sideways = parseFloat(about.style.getPropertyValue('--about-progress')) || 0
      }
      const fest = document.querySelector<HTMLElement>('.fest-scene.is-sideways.is-shown')
      if (fest && !fest.classList.contains('is-leaving')) {
        sideways = fest.classList.contains('is-news') ? 1 : 0
      }

      const isAcross = sideways !== null && !still
      across.classList.toggle('is-on', isAcross)
      up.classList.toggle('is-on', !isAcross && !still)
      if (isAcross) {
        acrossThumb.style.transform = `translate3d(${(sideways as number) * 100}%, 0, 0)`
      } else if (!still) {
        const length = Math.max(36, (vh * vh) / total)
        const progress = Math.min(1, Math.max(0, window.scrollY / (total - vh)))
        upThumb.style.height = `${length}px`
        upThumb.style.transform = `translate3d(0, ${progress * (vh - length)}px, 0)`
      }
    }
    // drawn straight away on every scroll (a few small sums), like the
    // homepage scenes, so it keeps exact pace with the page
    const queue = () => {
      window.cancelAnimationFrame(frame)
      draw()
    }
    draw()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    // the homepage scenes change state on scroll; catch class changes too
    const watch = new MutationObserver(queue)
    document.querySelectorAll('.about-scene, .fest-scene').forEach((el) =>
      watch.observe(el, { attributes: true, attributeFilter: ['class'] }),
    )
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      watch.disconnect()
    }
  }, [])

  return (
    <>
      <div aria-hidden="true" className="scroll-line scroll-line--up" ref={upRef}>
        <span className="scroll-line__thumb" />
      </div>
      <div aria-hidden="true" className="scroll-line scroll-line--across" ref={acrossRef}>
        <span className="scroll-line__thumb" />
      </div>
    </>
  )
}
