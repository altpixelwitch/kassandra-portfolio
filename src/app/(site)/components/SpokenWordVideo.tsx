'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'

/* The spoken word player (Emma, 9 Dec: no download, no playback speed, and
   controls that belong to the page). The browser's own controls are replaced
   by the site's: a small bare play triangle, a thin emerald progress line,
   time in small capitals and sound (no full screen, and no subtitles or
   translation menu: Emma, 19 Dec), fading away while
   the poem plays and coming back when the pointer moves.

   Sound: Kass's videos are recorded on her phone and come out quiet, and a
   browser can't play a video louder than 100% (Emmi, 9 Dec), so the first
   time one plays its sound goes through a boost with a limiter after it. */

const BOOST = 2.5
const IDLE_MS = 2500

type Props = {
  id: number | string
  src: string
  title: string
}

const clock = (value: number) => {
  if (!Number.isFinite(value) || value < 0) return '0:00'
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const Icon = {
  play: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" strokeLinejoin="round" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z" fill="currentColor" />
    </svg>
  ),
  sound: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill="currentColor" stroke="none" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" strokeLinecap="round" />
    </svg>
  ),
  muted: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill="currentColor" stroke="none" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" strokeLinecap="round" />
    </svg>
  ),
}

export default function SpokenWordVideo({ src, title }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const idleRef = useRef(0)

  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [idle, setIdle] = useState(false)

  /* ---------- sound boost ---------- */
  const boost = (video: HTMLVideoElement) => {
    if (ctxRef.current) {
      ctxRef.current.resume().catch(() => {})
      return
    }
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      const ctx = new Ctx()
      const source = ctx.createMediaElementSource(video)
      const gain = ctx.createGain()
      gain.gain.value = BOOST
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -10
      limiter.knee.value = 6
      limiter.ratio.value = 12
      limiter.attack.value = 0.003
      limiter.release.value = 0.25
      source.connect(gain)
      gain.connect(limiter)
      limiter.connect(ctx.destination)
      ctxRef.current = ctx
      ctx.resume().catch(() => {})
    } catch {
      /* no boost: the video plays at its own volume */
    }
  }

  /* ---------- controls ---------- */
  const wake = useCallback(() => {
    setIdle(false)
    window.clearTimeout(idleRef.current)
    idleRef.current = window.setTimeout(() => setIdle(true), IDLE_MS)
  }, [])

  useEffect(() => () => window.clearTimeout(idleRef.current), [])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => {})
    else video.pause()
    wake()
  }

  const seek = (value: number) => {
    const video = videoRef.current
    if (!video || !Number.isFinite(value)) return
    video.currentTime = Math.max(0, Math.min(value, video.duration || value))
    setTime(video.currentTime)
  }

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button, input')) return
    if (event.key === ' ' || event.key === 'k') {
      event.preventDefault()
      toggle()
    } else if (event.key === 'ArrowRight') seek(time + 5)
    else if (event.key === 'ArrowLeft') seek(time - 5)
  }

  const progress = duration ? (time / duration) * 100 : 0
  const quiet = playing && idle

  return (
    <div
      ref={wrapRef}
      className={`spoken-word__video site-player${playing ? ' is-playing' : ''}${quiet ? ' is-idle' : ''}`}
      onPointerMove={wake}
      onKeyDown={onKey}
    >
      <video
        ref={videoRef}
        className="site-player__video"
        playsInline
        preload="metadata"
        src={`${src}#t=0.1`}
        aria-label={title}
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        onContextMenu={(event) => event.preventDefault()}
        onClick={toggle}
        onPlay={(event) => {
          setPlaying(true)
          setStarted(true)
          boost(event.currentTarget)
          wake()
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
      />

      {!playing && (
        <button
          type="button"
          className={`site-player__big${started ? ' is-resume' : ''}`}
          onClick={toggle}
          aria-label="Play"
        >
          {Icon.play}
        </button>
      )}

      <div className="site-player__bar">
        <button type="button" className="site-player__button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? Icon.pause : Icon.play}
        </button>
        <span className="site-player__time notranslate" translate="no">
          {clock(time)} <i>/</i> {clock(duration)}
        </span>
        <input
          className="site-player__progress"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label="Position"
          style={{ ['--progress' as string]: `${progress}%` }}
        />
        <button
          type="button"
          className="site-player__button"
          onClick={() => {
            const video = videoRef.current
            if (video) video.muted = !video.muted
          }}
          aria-label={muted ? 'Sound on' : 'Mute'}
        >
          {muted ? Icon.muted : Icon.sound}
        </button>
      </div>
    </div>
  )
}
