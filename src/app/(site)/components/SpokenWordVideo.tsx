'use client'

import { useEffect, useRef, type SyntheticEvent } from 'react'
import { getLanguage, languages, onLanguageChange } from '../i18n/pageTranslator'

/* Kass's spoken word videos are recorded on her phone and come out quiet,
   and a browser can't play a video louder than 100% (Emmi, 9 Dec: "the
   volume on video isn't very loud"). So the first time one plays, its sound
   goes through a boost with a limiter after it: quiet speech comes up about
   two and a half times, and loud moments are held back so they never crackle.
   If the browser can't do this, the video simply plays as it is. */
const BOOST = 2.5

type Props = {
  id: number | string
  src: string
  title: string
}

/* Subtitles (lib/captions.ts): every language sits under the player's CC
   button, and the visitor's own language switches on by itself, except
   English, which they can turn on there (Emma, 9 Dec). */
export default function SpokenWordVideo({ id, src, title }: Props) {
  const ctxRef = useRef<AudioContext | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const show = (language: string) => {
      const tracks = videoRef.current?.textTracks
      if (!tracks) return
      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i]
        track.mode = language !== 'en' && track.language === language ? 'showing' : 'disabled'
      }
    }
    show(getLanguage())
    return onLanguageChange(show)
  }, [])

  const onPlay = (event: SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget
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

  return (
    <video
      ref={videoRef}
      className="spoken-word__video"
      controls
      playsInline
      preload="metadata"
      src={`${src}#t=0.1`}
      aria-label={title}
      onPlay={onPlay}
    >
      {languages.map((language) => (
        <track
          key={language.code}
          kind="subtitles"
          label={language.name}
          srcLang={language.code}
          src={`/site-captions/${id}/${language.code}.vtt`}
        />
      ))}
    </video>
  )
}
