'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useRipple } from './AboutPortrait'
import { onLanguageChange } from '../i18n/pageTranslator'

/* The About page's questions (Emma's request): her portrait in the gold
   frame ripples like liquid glass under the mouse or a finger, as on the
   homepage, and moving across it brings the questions out from behind the
   frame one at a time, each with its answer, taking turns left and right:
   there is only ever one on each side, so each new question takes the
   place of the older one on its side while the other side stays.
   Beneath, TOUCH ME, then AGAIN, then FIN once every question is out.
   The answers are Kass's own once she writes them in the dashboard (About
   › chapters); until then the page shows what each will hold. Reduced
   motion: everything in place, no ripple. */

export type AboutQuestion = { heading: string; body: string }

// slower than the homepage roles (Emma): a good sweep across the portrait
// for each question, and never two within most of a second
const FIRST_STEP = 24
const STEP = 150
const MIN_GAP = 750

export default function AboutQuestions({
  children,
  questions,
}: {
  children: ReactNode
  questions: AboutQuestion[]
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const figureRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLElement | null>(null)
  const [calm, setCalm] = useState(false)
  const [released, setReleased] = useState(0)
  const countRef = useRef(0)
  const travelRef = useRef(0)
  const lastReleaseRef = useRef(0)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setCalm(query.matches)
    update()
    query.addEventListener('change', update)
    windowRef.current = figureRef.current?.querySelector('.profile__photo-window') ?? null
    return () => query.removeEventListener('change', update)
  }, [])

  const poke = useRipple(windowRef, !calm)

  // each question starts behind the middle of the frame and comes out to
  // its place: measure how far that is
  const measure = () => {
    const stage = stageRef.current
    const figure = figureRef.current
    if (!stage || !figure) return
    const within = (el: HTMLElement) => {
      let x = 0
      let y = 0
      let node: HTMLElement | null = el
      while (node && node !== stage) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      return { x, y }
    }
    const f = within(figure)
    const cx = f.x + figure.offsetWidth / 2
    const cy = f.y + figure.offsetHeight / 2
    stage.querySelectorAll<HTMLElement>('.about-q').forEach((item) => {
      const w = within(item)
      item.style.setProperty('--from-x', `${cx - (w.x + item.offsetWidth / 2)}px`)
      item.style.setProperty('--from-y', `${cy - (w.y + item.offsetHeight / 2)}px`)
    })
  }

  useEffect(() => {
    measure()
    document.fonts?.ready.then(measure).catch(() => {})
    window.addEventListener('resize', measure)
    const off = onLanguageChange(() => window.requestAnimationFrame(measure))
    return () => {
      window.removeEventListener('resize', measure)
      off()
    }
  }, [])

  const release = () => {
    const now = performance.now()
    if (countRef.current >= questions.length || now - lastReleaseRef.current < MIN_GAP) return
    lastReleaseRef.current = now
    countRef.current += 1
    travelRef.current = 0
    setReleased(countRef.current)
  }

  const travel = (distance: number) => {
    travelRef.current += distance
    if (travelRef.current >= (countRef.current === 0 ? FIRST_STEP : STEP)) release()
  }

  const pointAt = (clientX: number, clientY: number) => {
    const box = windowRef.current?.getBoundingClientRect()
    if (!box) return null
    const x = (clientX - box.left) / box.width
    const y = (clientY - box.top) / box.height
    return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null
  }

  const lastMouse = useRef<{ x: number; y: number; t: number } | null>(null)
  const onPointerMove = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const prev = lastMouse.current
    const now = performance.now()
    if (prev) travel(Math.hypot(event.clientX - prev.x, event.clientY - prev.y))
    if (!prev || now - prev.t >= 70) {
      const at = pointAt(event.clientX, event.clientY)
      if (at) poke.current(at.x, at.y, 0.35)
      lastMouse.current = { x: event.clientX, y: event.clientY, t: now }
    } else {
      lastMouse.current = { x: event.clientX, y: event.clientY, t: prev.t }
    }
  }
  const onPointerDown = (event: React.PointerEvent) => {
    const at = pointAt(event.clientX, event.clientY)
    poke.current(at?.x ?? 0.5, at?.y ?? 0.45, 1)
    release()
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    poke.current(0.5, 0.45, 1)
    release()
  }

  // a finger moving across the portrait, read without holding up the scroll
  useEffect(() => {
    const figure = figureRef.current
    if (!figure || calm) return
    let last: { x: number; y: number; t: number } | null = null
    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      last = touch ? { x: touch.clientX, y: touch.clientY, t: 0 } : null
    }
    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!touch) return
      const now = performance.now()
      if (last) travel(Math.hypot(touch.clientX - last.x, touch.clientY - last.y))
      if (!last || now - last.t >= 90) {
        const at = pointAt(touch.clientX, touch.clientY)
        if (at) poke.current(at.x, at.y, 0.5)
        last = { x: touch.clientX, y: touch.clientY, t: now }
      } else {
        last = { x: touch.clientX, y: touch.clientY, t: last.t }
      }
    }
    figure.addEventListener('touchstart', onStart, { passive: true })
    figure.addEventListener('touchmove', onMove, { passive: true })
    return () => {
      figure.removeEventListener('touchstart', onStart)
      figure.removeEventListener('touchmove', onMove)
    }
  }, [calm])

  const done = released >= questions.length
  const prompt = calm || done ? 'fin' : released === 0 ? 'touch' : 'again'

  // alternate: first left, second right, third left…
  const item = (question: AboutQuestion, index: number) => (
    <div
      className={`about-q about-q--${index % 2 ? 'right' : 'left'}${
        calm ? ' is-out' : index >= released ? '' : index >= released - 2 ? ' is-out' : ' is-past'
      }`}
      key={`${question.heading}-${index}`}
      style={{ '--turn': `${index % 2 ? 7 : -7}deg`, order: index } as CSSProperties}
    >
      <h2 className="about-q__question">{question.heading}</h2>
      <p className="about-q__answer">{question.body}</p>
    </div>
  )
  const left = questions.map((q, i) => ({ q, i })).filter(({ i }) => i % 2 === 0)
  const right = questions.map((q, i) => ({ q, i })).filter(({ i }) => i % 2 === 1)

  return (
    <div className={`about-qs${calm ? ' is-calm' : ''}`} ref={stageRef}>
      <div className="about-qs__column about-qs__column--left">
        {left.map(({ q, i }) => item(q, i))}
      </div>
      <div
        aria-label="Touch the portrait"
        className="about-qs__portrait"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerLeave={() => (lastMouse.current = null)}
        onPointerMove={onPointerMove}
        ref={figureRef}
        role="button"
        tabIndex={0}
      >
        {children}
      </div>
      <div className="about-qs__column about-qs__column--right">
        {right.map(({ q, i }) => item(q, i))}
      </div>
      <p aria-live="polite" className="about-stage__prompt about-qs__prompt">
        <span aria-hidden={prompt !== 'touch'} className={prompt === 'touch' ? 'is-on' : ''}>
          Touch me
        </span>
        <span aria-hidden={prompt !== 'again'} className={prompt === 'again' ? 'is-on' : ''}>
          Again
        </span>
        <span aria-hidden={prompt !== 'fin'} className={prompt === 'fin' ? 'is-on' : ''}>
          Fin
        </span>
      </p>
    </div>
  )
}
