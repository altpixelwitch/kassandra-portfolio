'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import AboutPortrait from './AboutPortrait'
import AwardsTable, { SAMPLE_AWARDS, type AwardRow } from './AwardsTable'
import CinematicEntrance from './CinematicEntrance'
import HomepageFooter from './HomepageFooter'
import KassandraLogo from './KassandraLogo'
import LanguageSelector from './LanguageSelector'
import SocialLinks from './SocialLinks'
import { onLanguageChange } from '../i18n/pageTranslator'
import { navigateHome } from './homeNavigation'

/* Only Kass's own images are shown. With no hero stills in the CMS, the hero
   uses the featured film's poster; with neither, the frame stays a quiet black. */

/* Same items and order as navigationItems in PortfolioHeader.tsx */
const navItems = [
  { label: 'Home', href: '/#home' },
  { label: 'Films', href: '/films' },
  { label: 'Poetry', href: '/poetry-writing' },
  { label: 'Festivals & Awards', href: '/awards' },
  { label: 'News', href: '/news' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export type HomeWork = {
  slug?: string | null
  title: string
  year?: string | null
  type?: string | null
  status?: string | null
  duration?: string | null
  synopsis?: string | null
  description?: string | null
  poster?: {
    url: string
    alt: string
  } | null
  awards?: { text?: string | null }[] | null
  credits?: { label?: string | null; value?: string | null }[] | null
  /* A link to the trailer (Vimeo, YouTube...) or an uploaded trailer video */
  trailerUrl?: string | null
  trailerVideo?: string | null
  /* where the whole film can be watched (the dashboard's "Watch film link") */
  watchUrl?: string | null
}

/* Emma's request: until a real film is published in the dashboard, the
   Films section shows this film (title, year, running time, credits and
   synopsis word for word as Emma gave them), so the whole layout can be
   shown. A published film replaces it automatically. */
/* Shown in the homepage Poetry screen until a picture or title is saved in
   the dashboard (Home page → Poetry on the home page), as the sample film is
   for Films. Temporary fictional title and synopsis requested for layout testing. */
const SAMPLE_POETRY: HomePoetry = {
  title: 'A Part of Me',
  synopsis: `A Part of Me is an intimate meditation on the loss of a soulmate and the kind of love that endures beyond separation. Through the ache of absence and the tenderness of remembrance, the speaker reflects on a connection so profound that losing the person does not mean losing the love. The poem explores what it means to carry someone within you long after they have gone, finding traces of their existence in the ordinary details of life, and accepting that some loves become inseparable from who we are, remaining a part of us even when we can no longer share our lives with them.`,
  /* Emmi's still for the poem (8 Dec) */
  image: { url: '/images/apart-of-me-poetry.avif', alt: 'Kassandra Stanley Shostle: A part of me will always miss you, a part of you will always know.' },
}

const SAMPLE_WORK: HomeWork = {
  slug: null,
  title: 'Vamp Ink',
  year: '2024',
  type: 'Short film',
  status: null,
  duration: '11 min',
  synopsis:
    'A mysterious tattoo artist offers her clients something more enduring than ink: the possibility of becoming immortal through art.',
  description:
    'Exploring the darker relationship between beauty, mortality and artistic obsession, Vamp Ink transforms the intimacy of tattooing into something sinister. Human flesh becomes the medium through which an artist pursues permanence, unsettling the distinction between the creation and the creator.',
  /* a still from Vamp Ink, supplied by Emma */
  poster: { url: '/images/vamp-ink-still.jpg', alt: 'Still from Vamp Ink' },
  credits: [
    { label: 'Director', value: 'Kassandra Stanley Shostle' },
    { label: 'Writer', value: 'Kassandra Stanley Shostle' },
    { label: 'Format', value: 'Short film' },
  ],
}

/* The homepage About me text: Kass's own words, word for word, given by Emma.
   Shown until "About me on the home page" is filled in the dashboard
   (Biography.homepageAbout), which then replaces it. */
/* Shown in the homepage News table until any news is published in the
   dashboard (Emma's words) */
const SAMPLE_NEWS: HomeNews[] = [{ body: '', date: 'Dec 2026', href: '', title: 'Developing feature' }]

/* The first entry (her opening sentence) is no longer shown, at Emma's
   request: the page starts from "Working across cinema…" */
const ABOUT_KASS = [
  'Kassandra Stanley is an international, award-winning filmmaker, screenwriter, producer, actress, and poet based in Paris.',
  'Working across cinema, literature, visual and performing arts, her creative practice explores the complexities of human nature, identity, desire, memory, and the relationship between the individual and society. Her cinematic sensibility draws upon European art cinema, Gothic romanticism, historical narratives, and psychological realism, with a particular interest in female authorship and the right to one’s own narrative.',
  'Her directorial works include the short films Alive (2023) and Vamp Ink (2024). Her achievements include the DALI Best Woman Filmmaker Award at the Barcelona Planet Film Festival and the Best Experimental Short Award at the Independent Shorts Awards in Los Angeles, alongside international festival selections.',
  'Beyond her directorial work, Kassandra’s experience extends to acting, film production, screenwriting, voice performance, and audiovisual media.',
  'She holds a Bachelor of Arts in Film, with honors, and a double minor in Fine Arts and Theatre Arts, as well as a Master of Arts in Global Communications from The American University of Paris.',
  'At the heart of her artistic practice lies a belief in cinema as a means of preserving human complexity, challenging inherited narratives, and giving expression to that which is too often misunderstood or left unspoken.',
]

export type HomePoetry = {
  title: string
  synopsis: string
  image: { url: string; alt?: string | null } | null
}

export type HomeBiography = {
  fullBiography: string
  /* the dashboard's "About me on the home page" (paragraphs split by a blank line) */
  homepageAbout?: string
  /* About me → Based in: the green city line */
  basedIn?: string
  portrait?: { alt: string; url: string } | null
  portraitPosition: string
  roles: string
  shortBiography: string
}

export type HomeNews = {
  body: string
  date: string
  href?: string
  title: string
}

function Chevron({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}

function SectionTitle({ children, kicker }: { children: ReactNode; kicker?: string }) {
  return (
    <header className="section-title">
      {kicker && <p className="section-title__kicker">{kicker}</p>}
      <h2>{children}</h2>
    </header>
  )
}

/* Emma's montage of Kass's work, looping behind her name until a film is
   uploaded in the dashboard (Home Page > Featured video). Converted from her
   clip to a light MP4 (H.264, 1280 × 720, no sound) that every browser plays. */
const MONTAGE = '/videos/kassandra-montage.mp4'
const MONTAGE_POSTER = '/videos/kassandra-montage-poster.jpg'
/* Emma's portrait (3:4) cut of the montage for phones, so the tall frame on
   a phone isn't a wide film cropped down: H.264, 720 × 960, no sound */
const MONTAGE_MOBILE = '/videos/kassandra-montage-mobile.mp4'
const MONTAGE_MOBILE_POSTER = '/videos/kassandra-montage-mobile-poster.jpg'
/* phones, and upright tablets, whose opening frame is tall like a phone's */
const PHONE_QUERY = '(max-width: 640px), (min-width: 701px) and (orientation: portrait)'

/* `playing` is false while the opening covers the page: the hidden video and
   slideshow would only take work away from the flowers, so they start when
   the homepage is uncovered */
function HeroSlideshow({
  images,
  video,
  playing,
}: {
  images: string[]
  video?: string | null
  playing: boolean
}) {
  const [active, setActive] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    /* with reduced motion the film stays on its first frame */
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (playing && !reduce) el.play().catch(() => {})
    else el.pause()
  }, [playing])
  /* Only the first still loads straight away; each next one loads just before it shows */
  const [loaded, setLoaded] = useState(1)

  useEffect(() => {
    setLoaded((count) => Math.max(count, Math.min(images.length, active + 2)))
  }, [active, images.length])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || images.length < 2 || !playing) return
    const timer = window.setInterval(() => setActive((i) => (i + 1) % images.length), 5500)
    return () => window.clearInterval(timer)
  }, [images.length, playing])

  /* phones get the portrait cut of the montage (a <source> per screen size,
     so each device downloads only its own); a film from the dashboard is
     the same on every screen */
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY)
    const update = () => setPhone(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  if (video === MONTAGE) {
    return (
      <div className="hero__slides" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero__video"
          poster={images[0] ?? (phone ? MONTAGE_MOBILE_POSTER : MONTAGE_POSTER)}
          muted
          loop
          playsInline
          preload="auto"
        >
          <source media={PHONE_QUERY} src={MONTAGE_MOBILE} type="video/mp4" />
          <source src={MONTAGE} type="video/mp4" />
        </video>
      </div>
    )
  }

  if (video) {
    return (
      <div className="hero__slides" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero__video"
          src={video}
          poster={images[0] ?? MONTAGE_POSTER}
          muted
          loop
          playsInline
          preload="auto"
        />
      </div>
    )
  }

  return (
    <div className="hero__slides" aria-hidden="true">
      {images.slice(0, loaded).map((src, i) => (
        <Image
          alt=""
          className={i === active ? 'is-active' : ''}
          fetchPriority={i === 0 ? 'high' : 'low'}
          fill
          key={src}
          loading="eager"
          sizes="(min-width: 900px) calc(100vw - 84px), calc(100vw - 36px)"
          src={src}
          unoptimized={!src.startsWith('/api/')}
        />
      ))}
    </div>
  )
}

/* About me as one held scene (Emma's request). On laptops the screen holds
   still for a short scroll while the heading and portrait fade away to the
   left and her name and words fade in from the right: the page's downward
   scroll drives it, so it moves exactly as far and as fast as the visitor
   scrolls. On phones, and for visitors who ask for less motion,
   the two screens simply follow one another down the page. */
/* The biography's left column on laptops (Emma's request), measured so it
   holds at every screen size and in every language:
   - the first paragraph's first line is level with the first line of
     "Beyond her directorial work…" (the right column's second paragraph),
     and it grows until its last line is level with the right column's last;
   - her name sits just above that paragraph and grows until the top of
     "Kassandra" is level with the right column's first line.
   Phones keep the plain layout. */
function useBioFit() {
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 900px) and (orientation: landscape)')
    const bio = document.getElementById('bio')
    const left = bio?.querySelector<HTMLElement>('.bio-col--first')
    const name = bio?.querySelector<HTMLElement>('.profile__name--logo')
    const first = name?.querySelector<HTMLElement>('.kass-logo__first')
    const last = name?.querySelector<HTMLElement>('.kass-logo__last')
    const lede = bio?.querySelector<HTMLElement>('.bio-lede')
    const right = bio?.querySelector<HTMLElement>('.bio-col--second')
    if (!left || !lede || !right || !name || !first || !last) return
    const pen = document.createElement('canvas').getContext('2d')
    // the inked top and baseline of a line of lettering, from its own font
    const ink = (el: HTMLElement) => {
      const rects = lines(el)
      const style = getComputedStyle(el)
      if (!pen || !rects.length) return { top: 0, base: 0 }
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const text = style.textTransform === 'uppercase' ? el.textContent!.toUpperCase() : el.textContent!
      const m = pen.measureText(text)
      const rect = rects[rects.length - 1]
      // the line's content box: font ascent above the baseline, descent below
      const base = rect.top + (rect.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent
      return { top: base - m.actualBoundingBoxAscent, base }
    }

    const lines = (el: HTMLElement) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return Array.from(range.getClientRects())
    }
    // the baseline of a paragraph's last line (Inter's descent is 0.24em)
    const lastBaseline = (el: HTMLElement) => {
      const rects = lines(el)
      const size = parseFloat(getComputedStyle(el).fontSize)
      return rects.length ? rects[rects.length - 1].bottom - size * 0.24 : 0
    }
    const firstTop = (el: HTMLElement) => {
      const rects = lines(el)
      const size = parseFloat(getComputedStyle(el).fontSize)
      return rects.length ? rects[0].bottom - size * 0.24 - size * 0.73 : 0 // cap top
    }

    const fit = () => {
      lede.style.fontSize = ''
      left.style.marginTop = ''
      name.style.fontSize = ''
      name.style.marginTop = ''
      const paragraphs = right.querySelectorAll<HTMLElement>('p')
      if (!wide.matches || paragraphs.length < 2) return
      const start = paragraphs[1]
      const end = paragraphs[paragraphs.length - 1]
      const place = (size: number) => {
        lede.style.fontSize = `${size}px`
        left.style.marginTop = '0px'
        left.style.marginTop = `${firstTop(start) - firstTop(lede)}px`
        return lastBaseline(lede) - lastBaseline(end)
      }
      // the largest size that does not run past the right column's last line
      let low = 12
      let high = 48
      for (let step = 0; step < 18; step++) {
        const mid = (low + high) / 2
        if (place(mid) <= 0.5) low = mid
        else high = mid
      }
      place(low)

      // her name: from the right column's first line down to just above the
      // first paragraph, as large as that space (and the column's width) allows
      const top = firstTop(paragraphs[0])
      const bottom = firstTop(lede) - 30
      const size = (px: number) => {
        name.style.fontSize = `${px}px`
        name.style.marginTop = '0px'
        const shift = top - ink(first).top
        name.style.marginTop = `${shift}px`
        const fits = name.scrollWidth <= left.clientWidth + 0.5
        return { over: ink(last).base - bottom, fits }
      }
      let small = 20
      let big = 160
      for (let step = 0; step < 18; step++) {
        const mid = (small + big) / 2
        const r = size(mid)
        if (r.over <= 0.5 && r.fits) small = mid
        else big = mid
      }
      size(small)
      // then 43px higher (Emma)
      name.style.marginTop = `${parseFloat(name.style.marginTop) - 43}px`
    }

    fit()
    document.fonts?.ready.then(fit).catch(() => {})
    window.addEventListener('resize', fit)
    wide.addEventListener('change', fit)
    const off = onLanguageChange(() => window.requestAnimationFrame(fit))
    return () => {
      window.removeEventListener('resize', fit)
      wide.removeEventListener('change', fit)
      off()
    }
  }, [])
}

/* Festivals & Awards, then News, then the footer, on laptops (Emma's
   request), each a screen of its own:
   - Festivals fades in where About me has faded out (the scene starts one
     screen early, under About me's last screen, and holds still);
   - scrolling on, Festivals drifts away to the left as News comes in from
     the right, like the portrait giving way to her words;
   - last, News fades into the dark as the footer rises up over it.
   Phones and reduced motion keep the plain page. */
/* The Poetry screen after Films (Emmi, 8 Dec). On laptops it is a sideways
   handover, like Festivals giving way to News: Films holds, then drifts
   left and fades as Poetry comes in from the right; Poetry holds, then
   fades as Festivals & Awards rises over it. Elsewhere it is simply the
   next section. */
function PoetryScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const wide = window.matchMedia('(min-width: 900px) and (orientation: landscape)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const before = scene.previousElementSibling
    const films = before instanceof HTMLElement && before.tagName === 'SECTION' ? before : null
    // in screens of scroll once the scene reaches the top: the crossfade,
    // a hold, then the exit as Festivals rises (it starts a screen early)
    const CROSS = 1
    const EXIT_START = 1.6
    const EXIT_LENGTH = 1

    const hold = (on: boolean) => {
      films?.classList.toggle('is-held', on)
      films?.classList.toggle('is-going-left', on)
      if (films) films.style.top = on ? `${Math.min(0, window.innerHeight - films.offsetHeight)}px` : ''
      if (!on) films?.classList.remove('is-covered')
    }
    const place = () => {
      const vh = window.innerHeight
      const top = scene.getBoundingClientRect().top
      const t = -top / vh
      const cross = Math.min(1, Math.max(0, t / CROSS))
      const blend = cross * cross * (3 - 2 * cross)
      const exit = Math.min(1, Math.max(0, (t - EXIT_START) / EXIT_LENGTH))
      scene.style.setProperty('--poetry-cross', blend.toFixed(4))
      scene.style.setProperty('--poetry-exit', exit.toFixed(4))
      films?.style.setProperty('--works-cover', blend.toFixed(4))
      films?.classList.toggle('is-covered', blend > 0.5)
      // until it reaches the top its screen is hidden and lets the mouse through
      scene.classList.toggle('is-waiting', top > 1)
      scene.classList.toggle('is-gone', exit > 0.6)
      if (films) films.style.top = `${Math.min(0, vh - films.offsetHeight)}px`
    }
    // Read the actual held film frame, not a second approximation of its grid.
    const alignPoetry = () => {
      if (!films || !wide.matches || calm.matches) return
      const filmHeading = films.querySelector<HTMLElement>('.section-title h2')
      const filmFrame = films.querySelector<HTMLElement>('.work__poster')
      const filmTitle = films.querySelector<HTMLElement>('.work__title')
      const filmInfo = films.querySelector<HTMLElement>('.work__info')
      const pin = scene.querySelector<HTMLElement>('.poetry-scene__pin')
      if (!filmHeading || !filmFrame || !filmTitle || !filmInfo || !pin) return
      const origin = films.getBoundingClientRect()
      const heldTop = Math.min(0, window.innerHeight - films.offsetHeight)
      const heading = filmHeading.getBoundingClientRect()
      const frame = filmFrame.getBoundingClientRect()
      films.style.setProperty('--film-poster-half-height', `${filmFrame.offsetHeight / 2}px`)
      const title = filmTitle.getBoundingClientRect()
      const info = filmInfo.getBoundingClientRect()
      // Relative positioning moves the writing without affecting sticky/grid sizing.
      const appliedOffset = parseFloat(getComputedStyle(filmInfo).top) || 0
      films.style.setProperty('--film-copy-offset', `${frame.top - title.top + appliedOffset}px`)
      // Mirror the complete film composition relative to its own section,
      // rather than deriving a separate grid from Poetry's available width.
      const pinWidth = pin.clientWidth
      const sectionLeft = (pinWidth - origin.width) / 2
      const frameLeft = sectionLeft + frame.left - origin.left
      const infoRight = sectionLeft + info.right - origin.left
      scene.style.setProperty('--poetry-left', `${Math.max(0, pinWidth - infoRight)}px`)
      scene.style.setProperty('--poetry-right', `${Math.max(0, frameLeft)}px`)
      scene.style.setProperty('--poetry-info-w', `${info.width}px`)
      scene.style.setProperty('--poetry-gap', `${Math.max(0, info.left - frame.right)}px`)
      scene.style.setProperty('--poetry-heading-y', `${heading.top - origin.top + heldTop}px`)
      scene.style.setProperty('--poetry-frame-y', `${frame.top - origin.top + heldTop}px`)
      scene.style.setProperty('--poetry-frame-w', `${frame.width}px`)
      scene.style.setProperty('--poetry-frame-h', `${frame.height}px`)
      scene.style.setProperty('--poetry-title-y', `${title.top - frame.top}px`)
    }
    const observer = new ResizeObserver(alignPoetry)
    if (films) {
      observer.observe(films)
      const frame = films.querySelector('.work__poster')
      if (frame) observer.observe(frame)
    }
    const onScroll = () => place()
    const onResize = () => { place(); alignPoetry() }
    const setUp = () => {
      const sideways = wide.matches && !calm.matches
      scene.classList.toggle('is-sideways', sideways)
      hold(sideways)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (sideways) {
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onResize)
        place()
        alignPoetry()
      }
    }
    setUp()
    wide.addEventListener('change', setUp)
    calm.addEventListener('change', setUp)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      observer.disconnect()
      hold(false)
      wide.removeEventListener('change', setUp)
      calm.removeEventListener('change', setUp)
    }
  }, [])

  return (
    <div ref={sceneRef} className="poetry-scene">
      <div className="poetry-scene__pin">{children}</div>
    </div>
  )
}


/* A hand-drawn SVG visitor, independent of the cinematic scroll geometry. */

/* Two tiny SVG spiders meet below the poetry composition, then part. */
function PoetrySpiderPair() {
  const ref = useRef<HTMLDivElement>(null)
  const played = useRef(false)
  const [active, setActive] = useState(false)
  useEffect(() => {
    const section = ref.current?.closest('#poetry')
    if (!section) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wide = window.matchMedia('(min-width: 900px) and (orientation: landscape)')
    let frame = 0
    const check = () => {
      if (played.current || calm.matches || !wide.matches) return
      const scene = section.closest<HTMLElement>('.poetry-scene')
      if (scene?.classList.contains('is-sideways') &&
          Number(scene.style.getPropertyValue('--poetry-cross')) > .93 &&
          Number(scene.style.getPropertyValue('--poetry-exit')) < .15) {
        played.current = true
        setActive(true)
        return
      }
      frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div ref={ref} className="poetry-spider-pair" aria-hidden="true">
      {active && [0, 1].map((side) => (
        <div key={side} className={'poetry-spider poetry-spider--' + side}
          onAnimationEnd={(event) => {
            if (side === 1 && event.target === event.currentTarget) setActive(false)
          }}>
          <span className="poetry-spider-silk" />
          <svg className="poetry-spider-shape" viewBox="0 0 40 40" width="22" height="22" fill="none">
            {[0, 1].map((mirror) => (
              <g key={mirror} transform={mirror ? 'translate(40 0) scale(-1 1)' : undefined}>
                {['M17 15 Q12 11 10 7 L3 10','M16 18 Q11 12 7 13 L1 19','M16 21 Q11 22 7 24 L2 31','M17 24 Q14 28 12 33 L5 37'].map((d, i) => (
                  <path key={i} d={d} className={'poetry-spider-leg poetry-spider-leg--' + ((i + mirror) % 4)} />
                ))}
              </g>
            ))}
            <ellipse cx="20" cy="24" rx="5.6" ry="7.5" fill="currentColor" />
            <ellipse cx="20" cy="15" rx="4" ry="4.5" fill="currentColor" />
          </svg>
        </div>
      ))}
    </div>
  )
}

function FestivalSpider() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const played = useRef(false)
  useEffect(() => {
    const node = ref.current
    const section = node?.closest('#festivals')
    if (!node || !section) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const check = () => {
      if (played.current || calm.matches) return
      const scene = section.closest('.fest-scene')
      const rect = section.getBoundingClientRect()
      const visible = scene?.classList.contains('is-sideways')
        ? scene.classList.contains('is-shown') && !scene.classList.contains('is-news') &&
          scene.getBoundingClientRect().top <= 0
        : rect.top < window.innerHeight * 0.35 && rect.bottom > window.innerHeight * 0.55
      if (visible) {
        played.current = true
        setActive(true)
        return
      }
      frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div ref={ref} className="festival-spider-marker" aria-hidden="true">
      {active && (
        <div className="festival-spider-flight">
          <span className="festival-spider-thread" />
          <svg className="festival-spider-body" viewBox="0 0 40 40" width="22" height="22" fill="none">
            {[0, 1, 2, 3].map((i) => (
              <g key={i} className={'festival-spider-leg festival-spider-leg--' + (i % 2)}>
                <path d={['M17 15 L10 7 L3 10','M16 18 L7 13 L1 19','M16 21 L7 24 L2 31','M17 24 L12 33 L5 37'][i]} />
              </g>
            ))}
            <g transform="translate(40 0) scale(-1 1)">
              {[0, 1, 2, 3].map((i) => (
                <g key={i} className={'festival-spider-leg festival-spider-leg--' + ((i + 1) % 2)}>
                  <path d={['M17 15 L10 7 L3 10','M16 18 L7 13 L1 19','M16 21 L7 24 L2 31','M17 24 L12 33 L5 37'][i]} />
                </g>
              ))}
            </g>
            <ellipse cx="20" cy="24" rx="5.8" ry="8" fill="currentColor" />
            <ellipse cx="20" cy="15" rx="4.2" ry="4.7" fill="currentColor" />
          </svg>
        </div>
      )}
    </div>
  )
}


/* A reverse shooting star, once per visit, when News becomes readable. */
function NewsShootingStar() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const played = useRef(false)
  useEffect(() => {
    const section = ref.current?.closest('#news')
    if (!section) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const check = () => {
      if (played.current || calm.matches) return
      const scene = section.closest('.fest-scene')
      const rect = section.getBoundingClientRect()
      const visible = scene?.classList.contains('is-sideways')
        ? scene.classList.contains('is-shown') && scene.classList.contains('is-news') &&
          !scene.classList.contains('is-leaving') &&
          Number(scene instanceof HTMLElement ? scene.style.getPropertyValue('--fest-news-blend') : 0) > 0.9
        : rect.top < window.innerHeight * 0.35 && rect.bottom > window.innerHeight * 0.35
      if (visible) {
        played.current = true
        setActive(true)
        return
      }
      frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div ref={ref} className="news-star-marker" aria-hidden="true">
      {active && [0, 1, 2, 3].map((i) => <div key={i} className={`news-star-flight news-star-flight--${i}`} onAnimationEnd={() => { if (i === 3) setActive(false) }}>
        <svg viewBox="0 0 180 28" width="180" height="28" fill="none">
          <defs>
            <linearGradient id={`news-star-silk-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#eee5d8" stopOpacity="0" />
              <stop offset=".7" stopColor="#eee5d8" stopOpacity=".28" />
              <stop offset="1" stopColor="#fff5e8" stopOpacity=".95" />
            </linearGradient>
          </defs>
          <path d="M0 14 Q85 12 162 14 Q85 16 0 14Z" fill={`url(#news-star-silk-${i})`} />
          <path d="M164 5 Q165 13 173 14 Q165 15 164 23 Q163 15 155 14 Q163 13 164 5Z" fill="#fff5e8" />
          <circle cx="164" cy="14" r="2" fill="white" />
        </svg>
      </div>)}
    </div>
  )
}

function FestNewsScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const footer = document.querySelector<HTMLElement>('.cinematic-footer')
    const wide = window.matchMedia('(min-width: 900px) and (orientation: landscape)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    /* Each handover plays as one timed fade once the scroll passes its
       point (styles.css sets the timing), rather than following every
       step of the wheel: smoother, and nothing waits on the scroll. In
       screens of scroll once the scene reaches the top: News takes over a
       quarter of the way in, and the footer rises over the last screen. */
    /* Festivals & Awards stays longer before News fades in, and News stays
       longer before the footer (Kass: the fade was far too quick) */
    const SWAP_START = 0.65
    const SWAP_END = 1.8
    const LEAVE = 2.6

    /* the section just before (Films since About me moved first, Emmi,
       8 Dec) holds once its end is on screen and fades back into the dark
       as Festivals & Awards rises, as Films used to for About me */
    const before = scene.previousElementSibling
    const held = before instanceof HTMLElement && before.tagName === 'SECTION' ? before : null
    const hold = (on: boolean) => {
      held?.classList.toggle('is-held', on)
      if (held) held.style.top = on ? `${Math.min(0, window.innerHeight - held.offsetHeight)}px` : ''
    }

    const place = () => {
      const vh = window.innerHeight
      const top = scene.getBoundingClientRect().top
      // 0 while Festivals is a screen below its starting point, 1 once shown
      // a little slower than Festivals' arrival, so the two overlap with no empty moment
      const cover = Math.min(1, Math.max(0, (vh - top) / (vh * (1 - EXIT * 0.65) * 1.5)))
      held?.style.setProperty('--works-cover', cover.toFixed(4))
      // while it comes up under About me's last screen it stays put; until
      // it is shown it is hidden and lets the mouse through to the portrait
      // its screen is fixed to the window (styles.css), so nothing has to
      // chase the scroll; it shows as About me goes
      scene.classList.toggle('is-shown', top < EXIT * 0.65 * vh)
      const scrolled = Math.max(0, -top)
      // The dissolve occupies a full stretch of scroll, rather than a timer
      // that can be overtaken by the next scene. Smoothstep eases both ends.
      const raw = Math.max(0, Math.min(1, (scrolled / vh - SWAP_START) / (SWAP_END - SWAP_START)))
      const blend = raw * raw * (3 - 2 * raw)
      scene.style.setProperty('--fest-news-blend', blend.toFixed(4))
      scene.classList.toggle('is-news', raw >= 0.5)
      // Jump directly to the fully readable News frame from the scroll line.
      scene.dataset.sideStart = String(Math.round(top + window.scrollY))
      scene.dataset.sideEnd = String(Math.round(top + window.scrollY + (SWAP_END + 0.06) * vh))
      const leaving = scrolled > LEAVE * vh
      scene.classList.toggle('is-leaving', leaving)
      footer?.classList.toggle('is-in', leaving)
    }
    const onScroll = () => place()
    const setUp = () => {
      const sideways = wide.matches && !calm.matches
      scene.classList.toggle('is-sideways', sideways)
      footer?.classList.toggle('is-rising', sideways)
      hold(sideways)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (sideways) {
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        place()
      }
    }
    setUp()
    wide.addEventListener('change', setUp)
    calm.addEventListener('change', setUp)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      footer?.classList.remove('is-rising')
      hold(false)
      wide.removeEventListener('change', setUp)
      calm.removeEventListener('change', setUp)
    }
  }, [])

  return (
    <section ref={sceneRef} className="fest-scene" aria-label="Festivals & Awards and News">
      <div className="fest-scene__pin">
        <div className="fest-scene__track">{children}</div>
      </div>
    </section>
  )
}

/* how much scroll (in screens) each homepage handover takes on laptops:
   short, so a couple of turns of the wheel or taps of the arrow move on
   (Emma). About me's last stretch and Festivals' start overlap by this */
const EXIT = 0.4

function AboutScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const wide = window.matchMedia('(min-width: 900px) and (orientation: landscape)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    /* Selected Works holds in place once its end is reached, and About me
       rises over it while it fades back into the dark, the way the
       showreel gives way to Selected Works (Emma's request) */
    /* the section just before About me on the page, if any (Emmi, 8 Dec:
       About me now comes straight after the opening film, so there is none
       and nothing is held; Films comes after it) */
    const before = scene.previousElementSibling
    const works = before instanceof HTMLElement && before.tagName === 'SECTION' ? before : null
    const holdWorks = () => {
      if (works) works.style.top = `${Math.min(0, window.innerHeight - works.offsetHeight)}px`
    }

    /* Her words are never squeezed into one screen (Emma's request): when
       they are taller than the screen, the scene grows by the difference,
       and once the crossfade is over the words carry on scrolling up by
       that much before the page moves on */
    const bio = scene.querySelector<HTMLElement>('#bio')
    /* The scene keeps one more screen at its end: About me fades into the
       dark over its first half, and Festivals & Awards (FestNewsScene, which
       starts a screen early) fades in over the second (Emma's request) */
    const bioBody = bio?.querySelector<HTMLElement>('.profile--bio')
    let overflow = 0
    const measure = () => {
      if (!bio || !bioBody) return
      // 48px above and below, as the tall layout sets in styles.css
      const need = bioBody.offsetHeight + 96
      overflow = Math.max(0, Math.ceil(need - window.innerHeight))
      // Give the portrait-to-biography crossfade 50% more scroll distance.
      // Keep the existing exit distance and tall-biography overflow unchanged.
      scene.style.height = `calc(410dvh + ${overflow}px)`
      scene.classList.toggle('is-tall', overflow > 0)
    }

    const place = () => {
      const top = scene.getBoundingClientRect().top
      // 0 while About me is below the screen, 1 once it has risen to the top
      const enter = Math.min(1, Math.max(0, 1 - top / window.innerHeight))
      scene.style.setProperty('--about-enter', enter.toFixed(4))
      works?.style.setProperty('--works-cover', enter.toFixed(4))
      // the crossfade takes the same scroll as before; any extra is the
      // words', then the last screen is Festivals rising over the words
      const fade = Math.max(1, scene.offsetHeight - (1 + EXIT) * window.innerHeight - overflow)
      const progress = Math.min(1, Math.max(0, -top / fade))
      scene.style.setProperty('--about-progress', progress.toFixed(4))
      const shift = Math.min(overflow, Math.max(0, -top - fade))
      scene.style.setProperty('--bio-shift', `${-shift}px`)
      scene.classList.toggle('is-bio', progress > 0.5)
      // where the sideways move starts and ends, for the scroll line
      scene.dataset.sideStart = String(Math.round(top + window.scrollY))
      scene.dataset.sideEnd = String(Math.round(top + window.scrollY + fade))
      const exit = Math.min(1, Math.max(0, (-top - fade - overflow) / (EXIT * window.innerHeight)))
      scene.style.setProperty('--about-exit', exit.toFixed(4))
      // halfway through its last screen About me fades away, in its own
      // time (styles.css), as Festivals & Awards fades in
      scene.classList.toggle('is-gone', exit >= 0.35)
    }
    // Decode the biography in place. Measure the original glyphs before
    // painting so justified lines and hyphenation never reflow into new shapes.
    const desktop = window.matchMedia('(min-width: 900px) and (orientation: landscape)')
    type Glyph = { text: string; x: number; y: number; width: number; order: number; coded: boolean }
    type Layer = {
      paragraph: HTMLElement
      overlay: HTMLCanvasElement
      ctx: CanvasRenderingContext2D
      originalColor: string
      originalPosition: string
      color: string
      glyphs: Glyph[]
      width: number
      height: number
    }
    const layers: Layer[] = []
    const alphabet = '0123456789ABCDEF{}[]<>/+=#'
    let scrambleFrame = 0
    let lastPaint = -Infinity
    let startedAt: number | null = null
    let completed = false
    const clearScramble = () => {
      cancelAnimationFrame(scrambleFrame)
      scrambleFrame = 0
      for (const { paragraph, overlay, originalColor, originalPosition } of layers) {
        overlay.remove()
        paragraph.style.color = originalColor
        paragraph.style.position = originalPosition
      }
      layers.length = 0
      startedAt = null
    }
    const makeLayer = (paragraph: HTMLElement): Layer | null => {
      const style = getComputedStyle(paragraph)
      const box = paragraph.getBoundingClientRect()
      if (box.width < 1 || box.height < 1) return null
      const overlay = document.createElement('canvas')
      const ctx = overlay.getContext('2d')
      if (!ctx) return null
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      overlay.width = Math.ceil(box.width * ratio)
      overlay.height = Math.ceil(box.height * ratio)
      ctx.scale(ratio, ratio)
      ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ')
      ctx.textBaseline = 'alphabetic'
      const metrics = ctx.measureText('Hg')
      const ascent = metrics.fontBoundingBoxAscent || parseFloat(style.fontSize) * 0.8
      const descent = metrics.fontBoundingBoxDescent || parseFloat(style.fontSize) * 0.2
      const glyphs: Glyph[] = []
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      let node: Node | null
      let order = 0
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? ''
        let offset = 0
        for (const char of Array.from(text)) {
          range.setStart(node, offset)
          offset += char.length
          range.setEnd(node, offset)
          const rect = range.getBoundingClientRect()
          const coded = /[\p{L}\p{N}]/u.test(char)
          if (!/\s/u.test(char) && rect.width > 0 && rect.height > 0) {
            glyphs.push({
              text: char,
              x: rect.left - box.left,
              y: rect.top - box.top + (rect.height - ascent - descent) / 2 + ascent,
              width: rect.width,
              order: order++,
              coded,
            })
          }
        }
      }
      if (!glyphs.length) return null
      overlay.setAttribute('aria-hidden', 'true')
      overlay.setAttribute('translate', 'no')
      overlay.className = 'notranslate'
      Object.assign(overlay.style, {
        position: 'absolute', top: '0', left: '0',
        width: `${box.width}px`, height: `${box.height}px`,
        pointerEvents: 'none', userSelect: 'none',
      })
      const layer = {
        paragraph, overlay, ctx, glyphs, width: box.width, height: box.height,
        originalColor: paragraph.style.color, originalPosition: paragraph.style.position,
        color: style.color,
      }
      paragraph.style.position = 'relative'
      paragraph.style.color = 'transparent'
      paragraph.appendChild(overlay)
      return layer
    }
    const paintScramble = (elapsed: number) => {
      layers.forEach(({ ctx, glyphs, width, height, color }, i) => {
        // A controlled reading-order sweep. Each paragraph starts a little
        // after the previous one; the reveal finishes even if scrolling stops.
        const fraction = Math.max(0, Math.min(1, (elapsed - i * 115) / 1250))
        const frontier = fraction * glyphs.length
        ctx.clearRect(0, 0, width, height)
        for (const glyph of glyphs) {
          const resolved = !glyph.coded || glyph.order < frontier
          ctx.fillStyle = resolved ? color : '#50c878'
          if (resolved) {
            ctx.fillText(glyph.text, glyph.x, glyph.y)
          } else {
            const symbol = alphabet[Math.floor(Math.random() * alphabet.length)]
            const symbolWidth = Math.min(ctx.measureText(symbol).width, glyph.width)
            ctx.fillText(symbol, glyph.x + (glyph.width - symbolWidth) / 2, glyph.y, glyph.width)
          }
        }
      })
    }
    const tickScramble = (now: number) => {
      scrambleFrame = 0
      if (!desktop.matches || calm.matches || scene.classList.contains('is-gone')) {
        clearScramble()
        return
      }
      if (startedAt === null) return
      const elapsed = now - startedAt
      if (elapsed >= 1250 + (layers.length - 1) * 115) {
        completed = true
        clearScramble()
        return
      }
      if (now - lastPaint >= 75) {
        paintScramble(elapsed)
        lastPaint = now
      }
      if (layers.length) scrambleFrame = requestAnimationFrame(tickScramble)
    }
    const scramble = () => {
      if (!desktop.matches || calm.matches || !bioBody || scene.classList.contains('is-gone')) {
        clearScramble()
        return
      }
      const progress = Number(scene.style.getPropertyValue('--about-progress'))
      if (progress <= 0.15) {
        completed = false
        clearScramble()
        return
      }
      if (completed || progress < 0.28) return
      if (!layers.length) {
        const paragraphs = Array.from(bioBody.querySelectorAll<HTMLElement>('.bio-lede, .bio-col--second > p'))
        for (const paragraph of paragraphs) {
          const layer = makeLayer(paragraph)
          if (layer) layers.push(layer)
        }
        if (!layers.length) return
        paintScramble(0)
      }
      if (progress >= 0.36 && startedAt === null) {
        startedAt = performance.now()
        lastPaint = -Infinity
        scrambleFrame = requestAnimationFrame(tickScramble)
      }
    }
    const stopScramble = () => {
      if (layers.length) completed = true
      clearScramble()
    }
    const offScrambleLanguage = onLanguageChange(stopScramble)
    desktop.addEventListener('change', stopScramble)
    calm.addEventListener('change', stopScramble)

    // placed straight away on every scroll (it is one small calculation), so
    // the slide keeps exact pace with the page
    const onScroll = () => { place(); scramble() }
    const onResize = () => {
      holdWorks()
      measure()
      place()
      scramble()
    }
    // the words change height with the fonts arriving and with the language
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => onResize())
    const setUp = () => {
      const sideways = wide.matches && !calm.matches
      scene.classList.toggle('is-sideways', sideways)
      works?.classList.toggle('is-held', sideways)
      if (!sideways && works) works.style.top = ''
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      watch?.disconnect()
      if (!sideways) {
        overflow = 0
        scene.style.height = ''
        scene.classList.remove('is-tall')
      }
      if (sideways) {
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onResize)
        if (bioBody) watch?.observe(bioBody)
        holdWorks()
        measure()
        place()
        scramble()
        // and once more when the fonts have arrived, in case nothing else does
        document.fonts?.ready.then(() => scene.classList.contains('is-sideways') && onResize())
      }
    }
    setUp()
    wide.addEventListener('change', setUp)
    calm.addEventListener('change', setUp)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      watch?.disconnect()
      clearScramble()
      offScrambleLanguage()
      desktop.removeEventListener('change', stopScramble)
      calm.removeEventListener('change', stopScramble)
      works?.classList.remove('is-held')
      wide.removeEventListener('change', setUp)
      calm.removeEventListener('change', setUp)
    }
  }, [])

  return (
    <section ref={sceneRef} className="about-scene" aria-label="About me">
      <div className="about-scene__pin">
        <div className="about-scene__track">{children}</div>
      </div>
    </section>
  )
}

export default function HomePageClient({
  awards,
  biography,
  contactEmail,
  featuredVideo,
  poetry = null,
  featuredWork,
  heroImages,
  news,
  skipEntrance = false,
}: {
  awards: AwardRow[]
  biography: HomeBiography
  contactEmail?: string | null
  featuredVideo?: string | null
  poetry?: HomePoetry | null
  featuredWork: HomeWork | null
  heroImages: string[]
  news: HomeNews[]
  skipEntrance?: boolean
}) {
  const [entranceVisible, setEntranceVisible] = useState(!skipEntrance)
  const [menuOpen, setMenuOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  useBioFit()

  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuCloseRef = useRef<HTMLButtonElement>(null)
  const previewButtonRef = useRef<HTMLButtonElement>(null)
  const previewCloseRef = useRef<HTMLButtonElement>(null)
  const mounted = useRef(false)

  const overlayOpen = menuOpen || previewOpen
  const pageLocked = overlayOpen || entranceVisible
  const heroStills =
    heroImages.length > 0 ? heroImages : featuredWork?.poster ? [featuredWork.poster.url] : []
  const film = featuredWork ?? SAMPLE_WORK
  const poem = {
    title: poetry?.title && !['Poems by Kassandra', 'An Apart of Me'].includes(poetry.title.trim()) ? poetry.title.replace(/\b(?:An )?Apart of Me\b/gi, 'A Part of Me') : SAMPLE_POETRY.title,
    synopsis: poetry?.synopsis && !['Her poems and the stories behind them.', 'Her poems, and the stories behind them.'].includes(poetry.synopsis.trim()) && poetry.title?.trim() !== 'An Apart of Me' ? poetry.synopsis.replace(/\b(?:An )?Apart of Me\b/gi, 'A Part of Me') : SAMPLE_POETRY.synopsis,
    image: poetry?.image ?? SAMPLE_POETRY.image,
  }
  /* About me: Kass's text from the dashboard (About me → "About me on the
     home page"), one paragraph per blank line; her original words until it's
     filled in. The first paragraph is the large one on the left. Sentences
     kept word for word still translate (i18n/translations.ts). */
  const aboutFromDashboard = (biography.homepageAbout ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const aboutParagraphs = aboutFromDashboard.length > 0 ? aboutFromDashboard : ABOUT_KASS.slice(1)
  const trailerUrl = featuredWork?.trailerUrl?.trim() || null
  const trailerVideo = featuredWork?.trailerVideo || null

  useLayoutEffect(() => {
    if (window.location.hash !== '#home') return

    // Inner-page HOME links use a client-side transition to the first film,
    // bypassing the opening crest without a flash or a full-page refresh.
    setEntranceVisible(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    document.body.style.overflow = pageLocked ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setPreviewOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [pageLocked])

  // Give the homepage a steady cinematic pace when an arrow key is held.
  // Native key-repeat otherwise rushes through the scroll-driven scenes.
  useEffect(() => {
    if (pageLocked) return
    const desktop = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let held: 'ArrowUp' | 'ArrowDown' | null = null
    let frame = 0
    let last = 0
    let pressedAt = 0
    let position = 0
    let targetY = 0
    let velocity = 0
    const stop = () => {
      held = null
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
      velocity = 0
    }
    const tick = (now: number) => {
      if (!desktop.matches || document.hidden) {
        stop()
        return
      }
      const dt = Math.min(40, last ? now - last : 16.7)
      last = now
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      // Ease into the movement, then maintain a deliberately slow pace.
      // The desired position advances only while the key is held; after
      // release the short interpolation settles without a long coast.
      const desired = held && now - pressedAt >= 120
        ? window.innerHeight * 0.00021 * (held === 'ArrowDown' ? 1 : -1)
        : 0
      velocity += (desired - velocity) * (1 - Math.exp(-dt / 180))
      if (held) targetY = Math.max(0, Math.min(max, targetY + velocity * dt))
      else velocity = 0
      targetY = Math.max(0, Math.min(max, targetY))
      position = Math.max(0, Math.min(max, position))
      position += (targetY - position) * (1 - Math.exp(-dt / 115))
      if (!held && Math.abs(targetY - position) < 0.75) {
        window.scrollTo({ top: Math.round(targetY), behavior: 'instant' })
        stop()
        return
      }
      const y = Math.round(position)
      if (Math.abs(window.scrollY - y) >= 1) window.scrollTo({ top: y, behavior: 'instant' })
      frame = requestAnimationFrame(tick)
    }
    const down = (event: KeyboardEvent) => {
      if (!desktop.matches || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, video, audio, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], [role="listbox"], [role="combobox"]')) return
      event.preventDefault()
      if (held === event.key || event.repeat) return
      if (!frame) {
        position = targetY = window.scrollY
        last = 0
      }
      held = event.key
      pressedAt = performance.now()
      velocity = 0
      // A tap is a small eased nudge, not an instant jump.
      targetY = position + (held === 'ArrowDown' ? 24 : -24)
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const up = (event: KeyboardEvent) => {
      if (event.key === held) {
        held = null
        velocity = 0
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', stop)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('pointerdown', stop, { passive: true })
    document.addEventListener('visibilitychange', stop)
    desktop.addEventListener('change', stop)
    return () => {
      stop()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', stop)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('pointerdown', stop)
      document.removeEventListener('visibilitychange', stop)
      desktop.removeEventListener('change', stop)
    }
  }, [pageLocked])

  useEffect(() => {
    if (!mounted.current) return
    if (menuOpen) menuCloseRef.current?.focus()
    else menuButtonRef.current?.focus({ preventScroll: true })
  }, [menuOpen])

  useEffect(() => {
    if (!mounted.current) return
    if (previewOpen) previewCloseRef.current?.focus()
    else previewButtonRef.current?.focus({ preventScroll: true })
  }, [previewOpen])

  useEffect(() => {
    mounted.current = true
  }, [])

  return (
    <>
      {entranceVisible && <CinematicEntrance onComplete={() => setEntranceVisible(false)} />}

      <div className="site" inert={pageLocked}>
        <LanguageSelector fixed />
        <button
          ref={menuButtonRef}
          className="menu-button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-controls="site-menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        {/* ---------- Hero: stills play inside a rounded frame ---------- */}
        <section id="home" className="hero">
          <div className="hero__frame">
            {/* the film uploaded in the dashboard (Home Page > Featured video), or the
                homepage photos, or until there is either, Emma's montage of Kass's work */}
            <HeroSlideshow
              images={heroStills}
              video={featuredVideo || (heroStills.length === 0 ? MONTAGE : null)}
              playing={!entranceVisible}
            />
            <div className="hero__shade" />
            <div className="hero__content">
              <KassandraLogo as="h1" className="hero__name" />
              <p className="hero__roles">{biography.roles}</p>
            </div>
            <nav className="hero__nav" aria-label="Main">
              <Link href="/about">About</Link>
              <Link href="/films">Films</Link>
            </nav>
          </div>
        </section>

        <main>
          {/* About me comes first, then Films (Emmi, 8 Dec) */}
          {/* ---------- About ---------- */}
          {/* About me: the heading and her framed portrait, then her name and
              words, which slide in from the right on laptops (AboutScene) */}
          <AboutScene>
          <section id="profile" className="block about-scene__panel">
            <SectionTitle>About me</SectionTitle>

            <div className="panel panel--emerald">
              <div className="profile profile--home profile--portrait">
                {/* the living poster: the photo ripples, her roles fly out from
                    behind the frame (AboutPortrait) */}
                <AboutPortrait>
                  <figure className="profile__photo">
                    <span className="profile__photo-window">
                      <Image
                        draggable={false}
                        loading="eager"
                        className={`profile__portrait profile__portrait--${biography.portraitPosition}`}
                        src={
                          biography.portrait?.url || '/images/kassandra-stanley-shostle-portrait.jpg'
                        }
                        alt="Kassandra Stanley Shostle"
                        sizes="(min-width: 900px) 300px, 60vw"
                        unoptimized={!biography.portrait?.url?.startsWith('/api/')}
                        width="789"
                        height="686"
                      />
                    </span>
                    <Image
                      className="profile__frame"
                      src="/images/ornate-gold-baroque-frame.webp"
                      alt=""
                      width="4096"
                      height="4096"
                      aria-hidden="true"
                      unoptimized
                    />
                  </figure>
                </AboutPortrait>
              </div>
            </div>
          </section>

          <section id="bio" className="block about-scene__panel">
            {/* Laid out like a magazine spread (Emma's request), on one shared
                grid so everything lines up: her name over the first column,
                BASED IN PARIS over the second on the surname's baseline, then
                two equal columns, the first paragraph set large on its own */}
            <div className="profile profile--home profile--bio">
              <KassandraLogo as="h3" className="profile__name profile__name--logo" />
              <div className="bio-col bio-col--first">
                {/* the city comes from About me → Based in (Paris until changed) */}
                <p className="bio-place">{`Based in ${biography.basedIn?.trim() || 'Paris'}`}</p>
                <p className="bio-lede">{aboutParagraphs[0]}</p>
              </div>
              <div className="bio-col bio-col--second">
                {aboutParagraphs.slice(1).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>
          </AboutScene>

          {/* ---------- Featured work ---------- */}
          <section id="works" className="block" data-zoom>
            <SectionTitle>Films</SectionTitle>

            <div className="panel panel--oxblood">
              {film ? (
                <div className="work">
                  <figure className="work__poster">
                    {/* with an uploaded trailer, the picture is the trailer itself,
                        played here with its own controls (Emma's request); the
                        poster shows until it starts. It never plays on its own. */}
                    {trailerVideo ? (
                      <video
                        className="work__poster-video"
                        controls
                        playsInline
                        preload="metadata"
                        poster={film.poster?.url}
                        src={trailerVideo}
                        aria-label="Trailer"
                      />
                    ) : film.poster ? (
                      <Image
                        src={film.poster.url}
                        alt={film.poster.alt}
                        fill
                        sizes="(min-width: 900px) 55vw, 100vw"
                      />
                    ) : (
                      <div className="work__poster-empty" aria-hidden="true" />
                    )}
                  </figure>

                  <div className="work__info">
                    <h3 className="work__title notranslate" translate="no">
                      {film.title}
                    </h3>
                    {/* the green line (type, status, running time, year) sits under the
                        title; "A film by…" under the poster was dropped, since the
                        credits already name her as director (Emma's request) */}
                    <p className="work__eyebrow">
                      {[film.type, film.status, film.duration, film.year]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {film.synopsis && (
                      <>
                        <h4 className="label-heading">Synopsis</h4>
                        <p className="lede">{film.synopsis}</p>
                      </>
                    )}
                    {film.description && <p>{film.description}</p>}

                    {film.credits && film.credits.length > 0 && (
                      <dl className="credits">
                        {film.credits.map((credit, index) => (
                          <div key={index}>
                            <dt>{credit.label}</dt>
                            <dd>{credit.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                  </div>

                  {/* Under the poster on larger screens, after the details on phones */}
                  <div className="button-row work__actions">
                    {/* Shown only when the film has a real trailer in the CMS */}
                    {trailerUrl ? (
                      <a
                        className="btn btn--primary"
                        href={trailerUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        Watch the trailer <Chevron />
                      </a>
                    ) : null}
                    {film.watchUrl?.trim() && (
                      <a
                        className="btn btn--ghost"
                        href={film.watchUrl.trim()}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        Watch film <Chevron />
                      </a>
                    )}
                    {/* to the full films page (Emma's request) */}
                    <Link className="btn btn--ghost" href="/films">
                      More films <Chevron />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="work-empty">
                  <p>Works will appear here as they are published.</p>
                  <Link className="btn btn--ghost" href="/films">
                    View films <Chevron />
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* ---------- Poetry (from the dashboard's Home page) ---------- */}
          {poem && (
            <PoetryScene>
              <section id="poetry" className="block" aria-label="Poetry">
                <PoetrySpiderPair />
                <SectionTitle>Poetry</SectionTitle>
                <div className={`poem${poem.image ? '' : ' poem--text'}`}>
                  <div className="poem__info">
                    {poem.title && (
                      <h3 className="poem__title notranslate" translate="no">
                        {poem.title}
                      </h3>
                    )}
                    <div className="poem__synopsis">
                      {poem.synopsis &&
                        poem.synopsis
                          .split(/\n\s*\n/)
                          .map((paragraph, index) => (
                            <p className={index === 0 ? 'lede' : undefined} key={index}>
                              {paragraph}
                            </p>
                          ))}
                    </div>
                    <div className="button-row poem__actions">
                      <Link className="btn btn--ghost" href="/poetry-writing">
                        Listen to poetry <Chevron />
                      </Link>
                    </div>
                  </div>
                  {poem.image && (
                    <figure className="poem__picture">
                      <Image
                        src={poem.image.url}
                        alt={poem.image.alt || ''}
                        fill
                        sizes="(min-width: 900px) 45vw, 100vw"
                      />
                    </figure>
                  )}
                </div>
              </section>
            </PoetryScene>
          )}

          <FestNewsScene>
          {/* ---------- Festivals & Awards ---------- */}
          {/* The top five from the dashboard's Festivals & Awards list, as a
              table; until any are published, the two awards from Kass's
              biography (Emma's request, so Kass can see it) */}
          <section id="festivals" className="block block--narrow">
            <FestivalSpider />
            <SectionTitle>Festivals &amp; Awards</SectionTitle>
            <AwardsTable rows={awards.length > 0 ? awards : SAMPLE_AWARDS} />
            <Link className="btn btn--ghost awards-table__more" href="/awards">
              All festivals &amp; awards <Chevron />
            </Link>
          </section>

          {/* ---------- News ---------- */}
          {/* Always shown, with the same quiet empty state until there is news */}
          <section id="news" className="block block--narrow" data-zoom>
            <NewsShootingStar />
            <SectionTitle>News</SectionTitle>
            {/* a table like Festivals & Awards (Emma's request): the newest
                three, each headline opening its story; until any news is
                published, Emma's line about the feature in development */}
            <table className="awards-table news-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">News</th>
                </tr>
              </thead>
              <tbody>
                {(news.length > 0 ? news : SAMPLE_NEWS).map((item, i) => (
                  <tr key={i}>
                    <td className="awards-table__year">{item.date}</td>
                    <th scope="row">
                      {/* plain text: news is a short update for fans, with no
                          page of its own to open (Emmi) */}
                      {item.title}
                    </th>
                  </tr>
                ))}
              </tbody>
            </table>
            <Link className="btn btn--ghost awards-table__more" href="/news">
              All news <Chevron />
            </Link>
          </section>
          </FestNewsScene>
        </main>
        <HomepageFooter contactEmail={contactEmail} />
      </div>

      {/* ---------- Full-screen menu ---------- */}
      <div
        className={`drawer-backdrop ${menuOpen ? 'is-open' : ''}`}
        inert={!menuOpen}
        onMouseDown={(event) => event.target === event.currentTarget && setMenuOpen(false)}
        aria-hidden={!menuOpen}
      >
        <aside
          className="drawer"
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div className="drawer__top">
            <KassandraLogo className="drawer__name" />
            <p className="drawer__roles">{biography.roles}</p>
            <button
              ref={menuCloseRef}
              className="drawer__close"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <nav className="drawer__links" aria-label="Site navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  if (item.href === '/#home') {
                    // Don't expose the page by closing the drawer before
                    // the HOME fade has covered it.
                    navigateHome(event, () => setMenuOpen(false))
                  } else {
                    setMenuOpen(false)
                  }
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="drawer__bottom">
            <SocialLinks className="drawer__socials" />
          </div>
        </aside>
      </div>

      {/* ---------- Trailer (an uploaded trailer video) ---------- */}
      {previewOpen && trailerVideo && (
        <div
          className="preview"
          role="dialog"
          aria-modal="true"
          aria-label="Trailer"
          onMouseDown={(e) => e.target === e.currentTarget && setPreviewOpen(false)}
        >
          <button
            ref={previewCloseRef}
            className="menu__close preview__close"
            onClick={() => setPreviewOpen(false)}
          >
            Close
          </button>
          <div className="preview__box">
            <video
              className="preview__video"
              autoPlay
              controls
              playsInline
              poster={featuredWork?.poster?.url}
              src={trailerVideo}
            />
          </div>
        </div>
      )}
    </>
  )
}
