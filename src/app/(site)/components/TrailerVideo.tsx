'use client'

/* A film's uploaded trailer. Before it plays it shows a plain black screen
   (an empty cover over the frame's black), never a frame from the trailer,
   and it plays from the very beginning (Emmi, 9 Dec: "it should start with
   a black screen"). */
const BLACK_COVER =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export default function TrailerVideo({ src, title }: { src: string; title: string }) {
  return (
    <video
      className="works-card__poster-video"
      controls
      playsInline
      preload="metadata"
      poster={BLACK_COVER}
      src={src}
      aria-label={`${title} trailer`}
    />
  )
}
