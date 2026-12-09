'use client'

import { useRef } from 'react'

/* A film's uploaded trailer. Before it plays it shows a frame a tenth of a
   second in (browsers otherwise show black or nothing), but pressing play
   always starts it from the very beginning (Emmi, 9 Dec: "why is the video
   not starting at the beginning"). */
export default function TrailerVideo({ src, title }: { src: string; title: string }) {
  const started = useRef(false)

  return (
    <video
      className="works-card__poster-video"
      controls
      playsInline
      preload="metadata"
      src={`${src}#t=0.1`}
      aria-label={`${title} trailer`}
      onPlay={(event) => {
        if (started.current) return
        started.current = true
        if (event.currentTarget.currentTime < 0.5) event.currentTarget.currentTime = 0
      }}
    />
  )
}
