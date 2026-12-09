'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/* After a message is sent (Emma, 9 Dec): the letter slips into an envelope,
   the flap folds shut, an oxblood wax seal is pressed on with a K, and the
   envelope is taken away. Then the thank-you shows. Kept physical on
   purpose: paper grain, an uneven blob of wax, weighted timing, no glow. */
const DURATION = 4250

export default function SealedEnvelope({ children }: { children: ReactNode }) {
  const [done, setDone] = useState(false)
  const animationRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setDone(true)
      return
    }
    // The form shrinks after submission; bring the replacement into view
    // before starting the animation, rather than playing it offscreen.
    const element = animationRef.current
    let timer: number | undefined
    let secondFrame = 0
    const frame = requestAnimationFrame(() => {
      element?.scrollIntoView({ block: 'center', behavior: 'instant' })
      secondFrame = requestAnimationFrame(() => {
        if (element) element.style.visibility = 'visible'
        element?.classList.add('wax-send--playing')
        timer = window.setTimeout(() => setDone(true), DURATION + 500)
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(secondFrame)
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [])

  if (done) return <div className="wax-send__after">{children}</div>

  return (
    <div ref={animationRef} className="wax-send" aria-hidden="true" style={{ visibility: 'hidden' }}>
      <div className="wax-send__envelope" onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && event.animationName === 'wax-away') setDone(true)
      }}>
        <div className="wax-send__back" />
        <div className="wax-send__flap wax-send__flap--open" />
        <div className="wax-send__letter">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="wax-send__front" />
        <div className="wax-send__flap wax-send__flap--shut" />
        <svg className="wax-send__seal" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="wax-fill" cx="42%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#8e1d2c" />
              <stop offset="55%" stopColor="#5a0d17" />
              <stop offset="100%" stopColor="#2e060b" />
            </radialGradient>
          </defs>
          {/* the poured wax, never quite round */}
          <path
            d="M51 4c9 1 13 6 20 7s14 6 16 14 8 11 7 20-5 12-4 20-6 14-14 17-12 9-22 9-13-5-21-7-13-8-16-16-9-11-8-20 5-13 4-21 6-13 14-16 13-8 24-7z"
            fill="url(#wax-fill)"
          />
          {/* where the stamp pressed */}
          <circle cx="50" cy="50" r="29" fill="none" stroke="#2a050a" strokeOpacity="0.55" strokeWidth="2.2" />
          <circle cx="50" cy="50" r="31.5" fill="none" stroke="#a8323f" strokeOpacity="0.25" strokeWidth="1" />
          <text className="wax-send__mark wax-send__mark--light" x="50.8" y="61.5" textAnchor="middle">
            K
          </text>
          <text className="wax-send__mark" x="50" y="60.5" textAnchor="middle">
            K
          </text>
        </svg>
      </div>
    </div>
  )
}
