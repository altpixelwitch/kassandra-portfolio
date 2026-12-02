import Image from 'next/image'
import AboutQuestions from './AboutQuestions'
import type { Biography, Media } from '@/payload-types'

function asMedia(value: number | string | Media | null | undefined) {
  return value && typeof value === 'object' && value.url ? value : null
}

/* The About page fields live in the "About page" section of About Me in the CMS */
type AboutFields = {
  aboutStandfirst?: string | null
  aboutOpening?: string | null
  aboutQuote?: string | null
  aboutChapters?: Array<{ heading?: string | null; body?: string | null; id?: string | null }> | null
}

/* The questions the About page asks, shown (Emma's request, so Kass can see
   the page) with what each answer will hold, until Kass writes her own in
   the dashboard (About › chapters), which then replace these. Nothing here
   states a fact about her. */
const PENDING_QUESTIONS = [
  {
    heading: 'Who are you beyond your professional titles?',
    body: 'Who Kassandra is beyond her professional titles, in her own words.',
  },
  {
    heading: 'What is your artistic philosophy?',
    body: 'Her artistic philosophy and the perspective she brings to her work.',
  },
  {
    heading: 'What draws you to filmmaking?',
    body: 'Her relationship with filmmaking.',
  },
  {
    heading: 'What does writing mean to you?',
    body: 'Her relationship with writing.',
  },
  {
    heading: 'How does performance influence your work?',
    body: 'The role of performance in her creative practice.',
  },
  {
    heading: 'What questions do you explore through your art?',
    body: 'The themes, questions and ideas that inform her films, writing and performances.',
  },
  {
    heading: 'How do you approach storytelling?',
    body: 'Her individual approach to storytelling.',
  },
]
/* A textarea can hold several paragraphs separated by blank lines */
function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
}

export default function BiographyPresentation({ biography }: { biography: Biography }) {
  const about = biography as Biography & AboutFields
  const portrait = asMedia(biography.portrait)
  const standfirst = about.aboutStandfirst?.trim() || 'In her own words'
  /* Until the About page has its own opening, her short and full biography stand in.
     Nothing here is written for her: with no words in the CMS, the section stays empty. */
  const opening =
    about.aboutOpening?.trim() ||
    [biography.shortBiography, biography.fullBiography]
      .map((text) => text?.trim())
      .filter(Boolean)
      .join('\n\n')
  const quote = about.aboutQuote?.trim()
  const written = (about.aboutChapters ?? []).filter(
    (chapter) => chapter.heading?.trim() && chapter.body?.trim(),
  )
  const legacyHeadings: Record<string, string> = {
    'beyond the titles': 'Who are you beyond your professional titles?',
    'on making art': 'What is your artistic philosophy?',
    'the questions in the work': 'What questions do you explore through your art?',
    'how a story is told': 'How do you approach storytelling?',
  }
  const normalize = (heading: string) => heading.trim().toLowerCase().replace(/[?]$/, '')
  const answers = new Map(written.map((chapter) => {
    const heading = chapter.heading!.trim()
    return [normalize(legacyHeadings[normalize(heading)] ?? heading), chapter.body!.trim()]
  }))
  /* Once Kass has saved her questions in the dashboard (About me → Questions
     and answers), they are the list, in her order, so she can change, reorder,
     add or remove questions. Until then, the seven questions below. */
  const ownList = written.length > 0
  const chapters = ownList
    ? written.map((chapter) => ({ heading: chapter.heading!.trim(), body: chapter.body!.trim() }))
    : PENDING_QUESTIONS.map((question) => ({
        heading: question.heading,
        body: answers.get(normalize(question.heading)) ?? question.body,
      }))
  // Preserve existing published custom chapters (including combined answers)
  // rather than silently discarding anything already entered in the CMS.
  const known = new Set(PENDING_QUESTIONS.map((question) => normalize(question.heading)))
  for (const chapter of ownList ? [] : written) {
    const heading = chapter.heading!.trim()
    if (!known.has(normalize(legacyHeadings[normalize(heading)] ?? heading))) {
      chapters.push({ heading, body: chapter.body!.trim() })
    }
  }

  return (
    <>
      <section className="works-page__intro about__intro">
        <h1>About</h1>
        <span>{standfirst}</span>
      </section>

      <div className="about-qs__wrap" data-no-scroll-cursor>
        <AboutQuestions questions={chapters}>
          <figure className="profile__photo">
            <span className="profile__photo-window">
              <Image
                alt="Kassandra Stanley Shostle"
                draggable={false}
                fetchPriority="high"
                loading="eager"
                className={`profile__portrait profile__portrait--${biography.portraitPosition || 'center'}`}
                height="686"
                sizes="(min-width: 900px) 300px, 60vw"
                src={portrait?.url || '/images/kassandra-stanley-shostle-portrait.jpg'}
                unoptimized={!portrait?.url?.startsWith('/api/')}
                width="789"
              />
            </span>
            <Image
              alt=""
              aria-hidden="true"
              className="profile__frame"
              height="4096"
              src="/images/ornate-gold-baroque-frame.webp"
              unoptimized
              width="4096"
            />
          </figure>
        </AboutQuestions>
      </div>

      <article className="about" aria-label="Biography">
        {opening && (
          <div className="about__opening">
            {paragraphs(opening).map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
        )}

        {quote && (
          <blockquote className="about__quote">
            <p>{quote}</p>
          </blockquote>
        )}

      </article>
    </>
  )
}
