'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { onLanguageChange } from '../i18n/pageTranslator'

/* The About me portrait as a living poster (Emma's request).

   The photograph (only the photograph: the gold frame stays still and sharp)
   ripples like liquid glass where the mouse or a finger passes. Moving across
   it also releases her roles from behind the frame, one at a time: each
   bursts out in its own direction, fast at first, and slows to a stop in its
   place. Nothing has to be clicked. Beneath, a line in jade asks to TOUCH ME,
   then AGAIN, then, once every phrase is out, to SCROLL ON. Nothing has to be
   touched to scroll on, and touch never blocks scrolling.

   On laptops the words hang either side of the frame in a loose, asymmetric
   arrangement; phones have their own vertical arrangement above and below it.
   Each word is shrunk if it needs to be so it fits in every language. With
   reduced motion there is no ripple and every phrase is simply in place. */

type Phrase = {
  id: string
  small?: string
  lines: string[]
  side: 'left' | 'right' | 'below'
  turn: number // the angle it bursts out at, in degrees, before it settles
}

// in the order moving across the portrait releases them
const PHRASES: Phrase[] = [
  { id: 'filmmaker', small: 'Award-winning', lines: ['Filmmaker'], side: 'left', turn: -16 },
  { id: 'screenwriter', lines: ['Screenwriter'], side: 'right', turn: 12 },
  { id: 'producer', lines: ['Producer'], side: 'left', turn: -8 },
  { id: 'actress', lines: ['Actress'], side: 'right', turn: 10 },
  { id: 'poet', lines: ['Poet'], side: 'left', turn: -20 },
  { id: 'performance', lines: ['Performance', 'Artist'], side: 'right', turn: 15 },
  { id: 'paris', lines: ['Based in Paris'], side: 'below', turn: -4 },
]
const ORDER = PHRASES.map((phrase) => phrase.id)
// how far the pointer travels across the portrait before the next word goes
const FIRST_STEP = 8
const STEP = 42
const MIN_GAP = 150 // ms between two words, so they always come out in turn

/* ---------- the liquid-glass ripple, drawn with WebGL over the photo ---------- */
const MAX_RIPPLES = 12
const VERTEX = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }`
const FRAGMENT = `precision highp float;
varying vec2 uv;
uniform sampler2D photo;
uniform float aspect;
uniform float now;
uniform vec4 ripples[${MAX_RIPPLES}]; // x, y, start time, strength
void main() {
  vec2 offset = vec2(0.0);
  float light = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = ripples[i];
    float age = now - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 3.2) continue;
    vec2 d = (uv - r.xy) * vec2(aspect, 1.0);
    float dist = length(d);
    float front = age * 0.32;               // the ring spreads outwards
    float band = dist - front;
    float fade = exp(-age * 1.35) * r.w;     // and softens as it goes
    float wave = sin(band * 46.0) * exp(-band * band * 70.0) * fade;
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    offset += dir * wave * 0.022 / vec2(aspect, 1.0);
    light += wave;
  }
  // a whisper of colour separation where the glass bends, like refraction
  float r = texture2D(photo, uv + offset * 1.08).r;
  float g = texture2D(photo, uv + offset).g;
  float b = texture2D(photo, uv + offset * 0.92).b;
  vec3 colour = vec3(r, g, b) + vec3(0.9, 0.85, 0.78) * max(light, 0.0) * 0.06;
  gl_FragColor = vec4(colour, 1.0);
}`

function useRipple(windowRef: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const pokeRef = useRef<(x: number, y: number, strength: number) => void>(() => {})

  useEffect(() => {
    const frame = windowRef.current
    const img = frame?.querySelector('img')
    if (!enabled || !frame || !img) return
    const canvas = document.createElement('canvas')
    canvas.className = 'about-ripple'
    canvas.setAttribute('aria-hidden', 'true')
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false })
    if (!gl) return

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
    }
    const vs = compile(gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT)
    if (!vs || !fs) return
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const where = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(where)
    gl.vertexAttribPointer(where, 2, gl.FLOAT, false, 0, 0)
    const uAspect = gl.getUniformLocation(program, 'aspect')
    const uNow = gl.getUniformLocation(program, 'now')
    const uRipples = gl.getUniformLocation(program, 'ripples')
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    const ripples = new Float32Array(MAX_RIPPLES * 4)
    let next = 0
    let raf = 0
    let ready = false
    const t0 = performance.now()
    const seconds = () => (performance.now() - t0) / 1000

    /* the photo exactly as the page shows it (cropped to fill, at its own
       focus point), painted at the screen's resolution */
    const paintPhoto = () => {
      const box = frame.getBoundingClientRect()
      if (!box.width || !img.naturalWidth) return false
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(box.width * dpr)
      const h = Math.round(box.height * dpr)
      canvas.width = w
      canvas.height = h
      const flat = document.createElement('canvas')
      flat.width = w
      flat.height = h
      const c = flat.getContext('2d')!
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      const dw = img.naturalWidth * scale
      const dh = img.naturalHeight * scale
      const [px, py] = getComputedStyle(img)
        .objectPosition.split(' ')
        .map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5))
      c.drawImage(img, (w - dw) * (px ?? 0.5), (h - dh) * (py ?? 0.5), dw, dh)
      gl.viewport(0, 0, w, h)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, flat)
      gl.uniform1f(uAspect, w / h)
      return true
    }

    const draw = () => {
      raf = 0
      const now = seconds()
      gl.uniform1f(uNow, now)
      gl.uniform4fv(uRipples, ripples)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      let alive = false
      for (let i = 0; i < MAX_RIPPLES; i++) {
        if (ripples[i * 4 + 3] > 0 && now - ripples[i * 4 + 2] < 3.2) alive = true
      }
      if (alive) raf = requestAnimationFrame(draw)
    }

    /* if the photo had no size yet when it loaded (still off-screen, a tab in
       the background), start again on the next resize or touch instead */
    const start = () => {
      if (ready || !img.naturalWidth || !paintPhoto()) return
      ready = true
      frame.appendChild(canvas)
      draw()
    }
    if (img.complete && img.naturalWidth) start()
    else img.addEventListener('load', start, { once: true })

    const onResize = () => {
      if (!ready) start()
      else if (paintPhoto()) draw()
    }
    window.addEventListener('resize', onResize)

    pokeRef.current = (x, y, strength) => {
      if (!ready) start()
      if (!ready) return
      ripples.set([x, y, seconds(), strength], next * 4)
      next = (next + 1) % MAX_RIPPLES
      if (!raf) raf = requestAnimationFrame(draw)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      img.removeEventListener('load', start)
      canvas.remove()
      pokeRef.current = () => {}
    }
  }, [windowRef, enabled])

  return pokeRef
}

export default function AboutPortrait({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const figureRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLElement | null>(null)
  const [calm, setCalm] = useState(false)
  const [released, setReleased] = useState(0) // how many words are out
  const countRef = useRef(0)
  const travelRef = useRef(0)
  const lastReleaseRef = useRef(0)
  const done = released >= ORDER.length

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setCalm(query.matches)
    update()
    query.addEventListener('change', update)
    windowRef.current = figureRef.current?.querySelector('.profile__photo-window') ?? null
    return () => query.removeEventListener('change', update)
  }, [])

  const poke = useRipple(windowRef, !calm)

  /* Each phrase starts behind the middle of the frame: the distance from its
     resting place to the frame's centre is measured (layout positions, which
     ignore the words' own movement), so it bursts out from behind the frame
     to exactly where it belongs */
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
    stage.querySelectorAll<HTMLElement>('.about-word').forEach((word) => {
      const w = within(word)
      word.style.setProperty('--from-x', `${cx - (w.x + word.offsetWidth / 2)}px`)
      word.style.setProperty('--from-y', `${cy - (w.y + word.offsetHeight / 2)}px`)
    })
  }

  /* Each phrase is shrunk, if it needs to be, to fit its place, so the same
     composition works in every language. FILMMAKER is fitted first and its
     size becomes --lead, of which every other title is a set fraction: the
     hierarchy holds however much anything had to shrink */
  const fit = () => {
    const stage = stageRef.current
    if (!stage) return
    const shrink = (word: HTMLElement) => {
      word.style.fontSize = ''
      const room = word.clientWidth
      const widest = () =>
        Math.max(...Array.from(word.children, (line) => (line as HTMLElement).scrollWidth))
      let size = parseFloat(getComputedStyle(word).fontSize)
      let guard = 0
      while (room > 0 && widest() > room + 0.5 && size > 11 && guard++ < 50) {
        size = Math.max(11, size * 0.96)
        word.style.fontSize = `${size}px`
      }
      return size
    }
    const lead = stage.querySelector<HTMLElement>('.about-word--filmmaker')
    stage.style.removeProperty('--lead')
    if (lead) stage.style.setProperty('--lead', `${shrink(lead)}px`)
    stage.querySelectorAll<HTMLElement>('.about-word:not(.about-word--filmmaker)').forEach(shrink)
    measure()
  }

  useEffect(() => {
    fit()
    const fonts = document.fonts
    fonts?.ready.then(fit).catch(() => {})
    window.addEventListener('resize', fit)
    // translated phrases have different lengths: fit them again
    const off = onLanguageChange(() => window.requestAnimationFrame(fit))
    return () => {
      window.removeEventListener('resize', fit)
      off()
    }
  }, [])

  const release = () => {
    const now = performance.now()
    if (countRef.current >= ORDER.length || now - lastReleaseRef.current < MIN_GAP) return
    lastReleaseRef.current = now
    countRef.current += 1
    travelRef.current = 0
    setReleased(countRef.current)
  }

  // movement across the portrait adds up; every so often another word goes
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

  /* The mouse: every movement over the portrait ripples it and counts
     towards the next word */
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
  const onPointerLeave = () => {
    lastMouse.current = null
  }
  // a tap or click still works too, but is never needed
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

  /* A finger: touchmove is listened to passively, so it keeps arriving while
     the page scrolls under the finger and never holds the scroll back */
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

  const isOut = (id: string) => calm || ORDER.indexOf(id) < released
  const prompt = calm || done ? 'scroll' : released === 0 ? 'touch' : 'again'

  const word = (phrase: Phrase) => (
    <p
      className={`about-word about-word--${phrase.id}${isOut(phrase.id) ? ' is-out' : ''}`}
      key={phrase.id}
      style={{ '--turn': `${phrase.turn}deg` } as React.CSSProperties}
    >
      {phrase.small && <span className="about-word__small">{phrase.small}</span>}
      {phrase.lines.map((line) => (
        <span className="about-word__line" key={line}>
          {line}
        </span>
      ))}
    </p>
  )

  return (
    <div className={`about-stage${calm ? ' is-calm' : ''}`} ref={stageRef}>
      <div className="about-stage__column about-stage__column--left">
        {PHRASES.filter((p) => p.side === 'left').map(word)}
      </div>

      <div
        aria-label="Touch the portrait"
        className="about-stage__portrait"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerLeave={onPointerLeave}
        onPointerMove={onPointerMove}
        ref={figureRef}
        role="button"
        tabIndex={0}
      >
        {children}
      </div>

      <div className="about-stage__column about-stage__column--right">
        {PHRASES.filter((p) => p.side === 'right').map(word)}
      </div>

      <div className="about-stage__below">{PHRASES.filter((p) => p.side === 'below').map(word)}</div>

      <p aria-live="polite" className="about-stage__prompt">
        <span aria-hidden={prompt !== 'touch'} className={prompt === 'touch' ? 'is-on' : ''}>
          Touch me
        </span>
        <span aria-hidden={prompt !== 'again'} className={prompt === 'again' ? 'is-on' : ''}>
          Again
        </span>
        <span aria-hidden={prompt !== 'scroll'} className={prompt === 'scroll' ? 'is-on' : ''}>
          Scroll on
        </span>
      </p>
    </div>
  )
}
