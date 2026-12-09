import Image from 'next/image'
import Link from 'next/link'
import type { Award, Media, Work } from '@/payload-types'

function asMedia(value: number | string | Media | null | undefined) {
  return value && typeof value === 'object' && value.url ? value : null
}

export default function FilmPresentation({
  film,
  priority = false,
  linkTitle = false,
  relatedAwards = [],
}: {
  film: Work
  priority?: boolean
  linkTitle?: boolean
  relatedAwards?: Award[]
}) {
  const poster = asMedia(film.poster)
  const galleryImages =
    film.gallery
      ?.map((item) => ({
        caption: item.caption,
        image: asMedia(item.image),
      }))
      .filter((item) => item.image) ?? []
  const filmHref = film.slug ? `/films/${film.slug}` : '/films'
  const trailer = asMedia(film.trailerFile)?.url || null

  return (
    <article className="works-card">
      {/* an uploaded trailer takes the picture's place, so the trailer sits
          on one side and the words on the other (Emmi, 9 Dec). Its cover is
          the trailer's own first frame, never the film's picture. */}
      <div className="works-card__media">
        {/* TRAILER above an uploaded trailer: green, the size and lettering
            of the film's title beside it, level with it (Emmi, 9 Dec) */}
        {trailer && (
          <h3 className="works-card__trailer-heading" aria-hidden="true">
            Trailer
          </h3>
        )}
      <div className={`works-card__poster${trailer ? ' works-card__poster--video' : ''}`}>
        {trailer ? (
          <video
            className="works-card__poster-video"
            controls
            playsInline
            preload="metadata"
            src={`${trailer}#t=0.1`}
            aria-label={`${film.title} trailer`}
          />
        ) : poster ? (
          linkTitle && film.slug ? (
            <Link href={filmHref} aria-label={`View ${film.title}`}>
              <Image
                src={poster.url!}
                alt={poster.alt}
                fill
                preload={priority}
                sizes="(min-width: 900px) 50vw, 100vw"
              />
            </Link>
          ) : (
            <Image
              src={poster.url!}
              alt={poster.alt}
              fill
              preload={priority}
              sizes="(min-width: 900px) 50vw, 100vw"
            />
          )
        ) : (
          <div className="works-card__empty" aria-hidden="true" />
        )}
      </div>

        {/* WATCH FILM sits small and green under the trailer or picture
            (Emmi, 9 Dec) */}
          {/* the whole film online (the "Watch film link" in the dashboard);
              the field is newer than payload-types.ts, hence the cast */}
          {(film as Work & { watchUrl?: string | null }).watchUrl?.trim() && (
            <div className="button-row works-card__watch">
              <a
                className="btn btn--ghost"
                href={(film as Work & { watchUrl?: string | null }).watchUrl!.trim()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch film
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
                  <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          )}
      </div>

      <div className="works-card__body">
        <h2 className="notranslate" translate="no">
          {linkTitle && film.slug ? <Link href={filmHref}>{film.title}</Link> : film.title}
        </h2>
        <p className="works-card__meta">
          {[film.year, film.type, film.status, film.duration].filter(Boolean).join(' · ')}
        </p>
        {film.synopsis && <p className="works-card__lede">{film.synopsis}</p>}
        {film.description && <p>{film.description}</p>}
        {film.additionalInformation && <p>{film.additionalInformation}</p>}

        {film.credits && film.credits.length > 0 && (
          <dl className="works-card__credits">
            {film.credits.map((credit) => (
              <div key={credit.id}>
                <dt>{credit.label}</dt>
                <dd className="notranslate" translate="no">
                  {credit.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {relatedAwards.length > 0 && (
          <ul className="works-card__awards">
            {relatedAwards.map((award) => (
              <li key={award.id}>
                {[award.recognition, award.awardName, award.festivalName, award.year]
                  .filter(Boolean)
                  .join(' · ')}
              </li>
            ))}
          </ul>
        )}

        {film.trailerUrl && (
          <a
            className="works-card__trailer"
            href={film.trailerUrl}
            target="_blank"
            rel="noreferrer"
          >
            Watch trailer
          </a>
        )}
      </div>

      {galleryImages.length > 0 && (
        <div className="works-card__gallery">
          {galleryImages.map((item, galleryIndex) => (
            <figure key={`${film.id}-${galleryIndex}`}>
              <div>
                <Image
                  src={item.image!.url!}
                  alt={item.image!.alt}
                  fill
                  sizes="(min-width: 900px) 24vw, 50vw"
                />
              </div>
              {item.caption && <figcaption>{item.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </article>
  )
}
