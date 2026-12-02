'use client'

import { useEffect, useRef } from 'react'

/* The scroll bar (Emma's request): no ordinary bar, just a thin jade line.
   Normally it runs down the right-hand edge and shows where you are on the
   page. Wherever the homepage moves sideways (her portrait giving way to
   her words, Festivals giving way to News) it moves to the bottom edge and
   shows how far across you are instead. It is hidden on a page that has
   nothing to scroll.
   It can be used too: drag the line, or click anywhere along it to glide
   there. Along the bottom, the left end is before the sideways move and
   the right end after it. */
export default function ScrollLine() {
  const upRef = useRef<HTMLDivElement>(null)
  const acrossRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const up = upRef.current
    const across = acrossRef.current
    if (!up || !across) return
    const upThumb = up.firstElementChild as HTMLElement
    const acrossThumb = across.firstElementChild as HTMLElement
    const roseMode = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)')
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

      // Desktop always uses one vertical rose handle, even in sideways scenes.
      const isAcross = !roseMode.matches && sideways !== null && !still
      across.classList.toggle('is-on', isAcross)
      up.classList.toggle('is-on', !isAcross && !still)
      if (isAcross) {
        acrossThumb.style.transform = `translate3d(${(sideways as number) * 100}%, 0, 0)`
      } else if (!still) {
        const length = roseMode.matches ? 20 : Math.max(36, (vh * vh) / total)
        const progress = Math.min(1, Math.max(0, window.scrollY / (total - vh)))
        upThumb.style.height = `${length}px`
        upThumb.style.transform = `translate3d(0, ${progress * Math.max(0, up.clientHeight - length)}px, 0)`
      }
    }
    // drawn straight away on every scroll (a few small sums), like the
    // homepage scenes, so it keeps exact pace with the page
    const queue = () => {
      window.cancelAnimationFrame(frame)
      draw()
    }
    draw()

    /* ---------- using the line ---------- */
    const scrollTo = (top: number, smooth: boolean) => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      window.scrollTo({ top: Math.max(0, Math.min(max, top)), behavior: smooth ? 'smooth' : 'instant' })
    }
    // down the right: the thumb follows the pointer; a click on the track
    // glides there
    let grab: number | null = null
    const upTarget = (clientY: number, offset: number) => {
      const vh = window.innerHeight
      const total = document.documentElement.scrollHeight
      const length = upThumb.offsetHeight
      const box = up.getBoundingClientRect()
      const fraction = (clientY - box.top - offset) / Math.max(1, box.height - length)
      return fraction * (total - vh)
    }
    const onUpDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      const box = upThumb.getBoundingClientRect()
      if (event.clientY >= box.top && event.clientY <= box.bottom) {
        grab = event.clientY - box.top
        up.setPointerCapture(event.pointerId)
        up.classList.add('is-dragging')
      } else {
        scrollTo(upTarget(event.clientY, upThumb.offsetHeight / 2), true)
      }
    }
    const onUpMove = (event: PointerEvent) => {
      if (grab === null) return
      scrollTo(upTarget(event.clientY, grab), false)
    }
    const onUpEnd = () => {
      grab = null
      up.classList.remove('is-dragging')
    }
    // along the bottom: the scene's own start and end
    const sideScene = () =>
      document.querySelector<HTMLElement>('.fest-scene.is-sideways.is-shown:not(.is-leaving)') ??
      document.querySelector<HTMLElement>('.about-scene.is-sideways:not(.is-gone)')
    let sliding = false
    const acrossTo = (clientX: number, smooth: boolean) => {
      const scene = sideScene()
      if (!scene) return
      const start = Number(scene.dataset.sideStart)
      const end = Number(scene.dataset.sideEnd)
      if (!Number.isFinite(start) || !Number.isFinite(end)) return
      let fraction = Math.min(1, Math.max(0, clientX / window.innerWidth))
      // Festivals or News: one or the other
      if (scene.classList.contains('fest-scene')) fraction = fraction < 0.5 ? 0 : 1
      scrollTo(start + fraction * (end - start), smooth)
    }
    const onAcrossDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      sliding = true
      across.setPointerCapture(event.pointerId)
      across.classList.add('is-dragging')
      acrossTo(event.clientX, true)
    }
    const onAcrossMove = (event: PointerEvent) => {
      if (sliding) acrossTo(event.clientX, false)
    }
    const onAcrossEnd = () => {
      sliding = false
      across.classList.remove('is-dragging')
    }
    up.addEventListener('pointerdown', onUpDown)
    up.addEventListener('pointermove', onUpMove)
    up.addEventListener('pointerup', onUpEnd)
    up.addEventListener('pointercancel', onUpEnd)
    across.addEventListener('pointerdown', onAcrossDown)
    across.addEventListener('pointermove', onAcrossMove)
    across.addEventListener('pointerup', onAcrossEnd)
    across.addEventListener('pointercancel', onAcrossEnd)

    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    roseMode.addEventListener('change', queue)
    // the homepage scenes change state on scroll; catch class changes too
    const watch = new MutationObserver(queue)
    document.querySelectorAll('.about-scene, .fest-scene').forEach((el) =>
      watch.observe(el, { attributes: true, attributeFilter: ['class'] }),
    )
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      roseMode.removeEventListener('change', queue)
      watch.disconnect()
      up.removeEventListener('pointerdown', onUpDown)
      up.removeEventListener('pointermove', onUpMove)
      up.removeEventListener('pointerup', onUpEnd)
      up.removeEventListener('pointercancel', onUpEnd)
      across.removeEventListener('pointerdown', onAcrossDown)
      across.removeEventListener('pointermove', onAcrossMove)
      across.removeEventListener('pointerup', onAcrossEnd)
      across.removeEventListener('pointercancel', onAcrossEnd)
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
