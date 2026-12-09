'use client'

/* A film's uploaded trailer. It opens on its own very first frame (black,
   the way the trailer begins) and plays from the very beginning (Emmi,
   9 Dec: "it should start with a black screen"). */
export default function TrailerVideo({ src, title }: { src: string; title: string }) {
  return (
    <video
      className="works-card__poster-video"
      controls
      playsInline
      preload="metadata"
      src={src}
      aria-label={`${title} trailer`}
    />
  )
}
