'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

/* The site's music (Emma's Moby Gratis track, licensed for sites with
   under 10,000 views). Browsers only allow sound after the visitor has
   clicked something, so pressing Enter on the opening screen readies it;
   nothing plays during the opening itself, and the track fades in once
   the garden has cleared and the first homepage frame shows. It loops
   without a gap (Web Audio, not an <audio> element, which pauses briefly
   at each loop) and carries on across pages, because the site layout
   that holds it stays in place between pages.

   The small control in the bottom-left corner turns it off and on; once
   turned off it stays off for the rest of the visit. A visitor who never
   presses Enter (who arrives on an inner page, say) hears nothing unless
   they press the control themselves. The track file has had its silent
   tail trimmed (public/audio/site-music.mp3). */
const SRC = '/audio/site-music.mp3'
const VOLUME = 0.5
const OFF_KEY = 'kss-music-off'

function saidOff() {
  try {
    return sessionStorage.getItem(OFF_KEY) === '1'
  } catch {
    return false
  }
}

function rememberOff(off: boolean) {
  try {
    if (off) sessionStorage.setItem(OFF_KEY, '1')
    else sessionStorage.removeItem(OFF_KEY)
  } catch {
    /* private browsing can refuse storage; the control still works */
  }
}

/* The song to play, asked of the dashboard at the moment Enter is pressed
   (Emmi, 8 Dec: pages built from an old saved copy kept playing the old
   song). Always this site's own address, so www. and the plain address
   both work. Falls back to the song the page was built with, then the
   built-in track. */
async function currentTrack(fallback: string): Promise<string> {
  try {
    const response = await fetch('/api/globals/homepage?depth=1', { cache: 'no-store' })
    if (!response.ok) return fallback
    const data = (await response.json()) as { music?: { url?: string | null } | null }
    const url = data.music && typeof data.music === 'object' ? data.music.url : null
    return url ? new URL(url, window.location.origin).pathname : fallback
  } catch {
    return fallback
  }
}

const samePath = (url: string) => {
  try {
    return new URL(url, window.location.origin).pathname
  } catch {
    return url
  }
}

export default function SiteMusic({ src }: { src?: string | null }) {
  // the dashboard's music if one was uploaded, else the built-in track
  const track = src || SRC
  const pathname = usePathname()
  const ctxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const bufferRef = useRef<Promise<AudioBuffer> | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const wantRef = useRef(false)
  const [playing, setPlaying] = useState(false)

  /* Creates the sound engine and starts loading the track; safe to call
     more than once */
  const prepare = useCallback(() => {
    if (ctxRef.current) return ctxRef.current
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return null
    const ctx = new Ctx()
    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
    ctxRef.current = ctx
    gainRef.current = gain
    bufferRef.current = currentTrack(samePath(track))
      .then((url) => fetch(url))
      /* the uploaded file can't be found (Emmi, 8 Dec: uploads lost in a
         redeploy): play the built-in track rather than nothing */
      .then((response) => (response.ok ? response : fetch(SRC)))
      .then((response) => response.arrayBuffer())
      .then(
        (data) =>
          new Promise<AudioBuffer>((resolve, reject) => ctx.decodeAudioData(data, resolve, reject)),
      )
    bufferRef.current.catch(() => {
      /* no track, no sound: the site carries on silently */
    })
    return ctx
  }, [track])

  const fadeTo = useCallback((level: number, seconds: number) => {
    const ctx = ctxRef.current
    const gain = gainRef.current
    if (!ctx || !gain) return
    const now = ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(level, now + seconds)
  }, [])

  const start = useCallback(
    async (seconds: number) => {
      const ctx = prepare()
      if (!ctx || !bufferRef.current) return
      wantRef.current = true
      try {
        await ctx.resume()
        const buffer = await bufferRef.current
        if (!wantRef.current) return
        setPlaying(true)
        if (!sourceRef.current) {
          const source = ctx.createBufferSource()
          source.buffer = buffer
          source.loop = true
          /* skip the encoder's few milliseconds of padding at each end, so
             the loop joins cleanly */
          source.loopStart = 0.05
          source.loopEnd = Math.max(0.1, buffer.duration - 0.05)
          source.connect(gainRef.current as GainNode)
          source.start(0, 0.05)
          sourceRef.current = source
        }
        const trailerPlaying = Array.from(
          document.querySelectorAll<HTMLMediaElement>('video, audio'),
        ).some((media) => !media.paused && !media.ended && !media.muted && media.volume > 0)
        fadeTo(trailerPlaying ? 0 : VOLUME, seconds)
      } catch {
        setPlaying(false)
      }
    },
    [fadeTo, prepare],
  )

  const stop = useCallback(() => {
    wantRef.current = false
    setPlaying(false)
    fadeTo(0, 0.8)
    const ctx = ctxRef.current
    window.setTimeout(() => {
      if (!wantRef.current) ctx?.suspend().catch(() => {})
    }, 900)
  }, [fadeTo])

  useEffect(() => {
    /* Enter pressed: the click lets the browser make sound later, so
       ready it now, silently */
    const onEnter = () => {
      if (saidOff()) return
      const ctx = prepare()
      ctx?.resume().catch(() => {})
    }
    /* the opening has finished and the homepage shows: fade the music in */
    const onEntered = () => {
      if (saidOff() || !ctxRef.current) return
      start(3)
    }
    /* quiet while the tab is in the background, back when it returns */
    const onVisibility = () => {
      const ctx = ctxRef.current
      if (!ctx || !wantRef.current) return
      if (document.hidden) ctx.suspend().catch(() => {})
      else ctx.resume().catch(() => {})
    }
    /* a trailer (or any other film with its sound on) playing anywhere on
       the site: the music fades out for it and back in when it stops. A
       trailer link that opens Vimeo or YouTube in a new tab is covered by
       the background pause above. */
    const filmsWithSound = () =>
      Array.from(document.querySelectorAll<HTMLMediaElement>('video, audio')).some(
        (media) => !media.paused && !media.ended && !media.muted && media.volume > 0,
      )
    let ducked = false
    let watch = 0
    const settle = () => {
      if (!wantRef.current) return
      const quiet = filmsWithSound()
      if (quiet === ducked) return
      ducked = quiet
      fadeTo(quiet ? 0 : VOLUME, quiet ? 0.6 : 2)
      /* a trailer window that is closed takes its video away without a
         pause, so while ducked check every second that it is still there */
      window.clearInterval(watch)
      if (quiet) watch = window.setInterval(settle, 1000)
    }
    const onMedia = (event: Event) => {
      if (event.target instanceof HTMLMediaElement) settle()
    }
    const mediaEvents = ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied']
    mediaEvents.forEach((name) => document.addEventListener(name, onMedia, true))
    /* arriving straight on an inner page (Films, Poetry…) without pressing
       Enter: browsers won't play sound until the visitor clicks, taps or
       presses a key, so the music fades in at that first touch, as it does
       on the homepage (Emmi, 9 Dec). The homepage keeps its own start after
       the opening; a visitor who turned the music off is left in quiet. If
       that first click is a trailer's play button, the music stays down
       for the trailer and comes in when it stops. */
    const firstTouch = (event: Event) => {
      /* a press on the music control itself is left to the control */
      if (event.target instanceof Element && event.target.closest('.site-music')) return
      if (saidOff() || window.location.pathname === '/') return
      if (wantRef.current && ctxRef.current?.state === 'running') return
      start(2)
    }
    const touchEvents = ['pointerdown', 'keydown'] as const
    const removeFirstTouch = () =>
      touchEvents.forEach((name) => window.removeEventListener(name, firstTouch, true))
    touchEvents.forEach((name) => window.addEventListener(name, firstTouch, true))
    window.addEventListener('kss:enter', onEnter)
    window.addEventListener('kss:entered', onEntered)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('kss:enter', onEnter)
      window.removeEventListener('kss:entered', onEntered)
      document.removeEventListener('visibilitychange', onVisibility)
      mediaEvents.forEach((name) => document.removeEventListener(name, onMedia, true))
      removeFirstTouch()
      window.clearInterval(watch)
    }
  }, [fadeTo, prepare, start])

  // Try automatically on every inner page, including client-side navigation.
  // If autoplay is blocked, a real interaction retries resume. Keep the
  // homepage entrance timing and the visitor's explicit mute preference.
  useEffect(() => {
    if (!pathname || pathname === '/' || saidOff() || (wantRef.current && ctxRef.current?.state === 'running')) return
    void start(2)
  }, [pathname, start])

  const toggle = () => {
    if (playing) {
      rememberOff(true)
      stop()
    } else {
      rememberOff(false)
      start(1.2)
    }
  }

  return (
    <button
      type="button"
      className={`site-music ${playing ? 'is-playing' : ''}`}
      aria-label="Music"
      aria-pressed={playing}
      title="Music"
      onClick={toggle}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        {playing ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M15.2 9.2a4 4 0 0 1 0 5.6" />
            <path d="M17.8 6.6a7.6 7.6 0 0 1 0 10.8" />
          </g>
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M15.5 9.5l5 5" />
            <path d="M20.5 9.5l-5 5" />
          </g>
        )}
      </svg>
    </button>
  )
}
