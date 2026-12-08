import type { Metadata } from 'next'
import Link from 'next/link'
import PortfolioHeader from '../components/PortfolioHeader'
import { getSpokenWord } from '@/lib/spokenWord'
import { getPublishedWritings, writingCategoryOrder, writingYear } from '@/lib/writings'

export const metadata: Metadata = {
  title: 'Poetry | Kassandra Stanley Shostle',
  description: 'Selected poetry by Kassandra Stanley Shostle.',
}

export default async function PoetryWritingPage() {
  const [writings, spokenWord] = await Promise.all([getPublishedWritings(), getSpokenWord()])
  // Only categories that hold published work are shown
  const groups = writingCategoryOrder
    .map((category) => ({
      ...category,
      items: writings.filter((writing) => writing.category === category.value && writing.slug),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <main className="works-page inner-page writing-page">
      <PortfolioHeader />
      <section className="works-page__intro writing-page__intro">
        <h1>Poetry</h1>
        <span>Selected poetry by Kassandra Stanley Shostle</span>
      </section>

      {spokenWord.length > 0 && (
        <section aria-labelledby="spoken-word" className="spoken-word" data-zoom>
          <h2 className="writing-collection__category" id="spoken-word">
            Spoken word
          </h2>
          {/* Kass's videos are made for Instagram, so each plays upright (9:16)
              with its own controls; the site music fades while one plays */}
          <ol className="spoken-word__list">
            {spokenWord.map((item) => (
              <li className="spoken-word__item" key={item.id}>
                <video
                  className="spoken-word__video"
                  controls
                  playsInline
                  preload="metadata"
                  src={`${item.video}#t=0.1`}
                  aria-label={item.title}
                />
                <h3 className="spoken-word__title notranslate" translate="no">
                  {item.title}
                </h3>
                {item.about && (
                  <p className="spoken-word__about notranslate" translate="no">
                    {item.about}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {groups.length > 0 ? (
        <div className="writing-collection">
          {groups.map((group) => (
            <section
              aria-labelledby={`writing-${group.value}`}
              className="writing-collection__group"
              data-zoom
              key={group.value}
            >
              <h2 className="writing-collection__category" id={`writing-${group.value}`}>
                {group.label}
              </h2>
              <ol className="writing-collection__list">
                {group.items.map((writing) => {
                  const year = writingYear(writing)
                  return (
                    <li key={writing.id}>
                      <Link className="writing-entry" href={`/poetry-writing/${writing.slug}`}>
                        <span className="writing-entry__title notranslate" translate="no">
                          {writing.title}
                        </span>
                        {writing.subtitle && (
                          <span className="writing-entry__subtitle notranslate" translate="no">
                            {writing.subtitle}
                          </span>
                        )}
                        {year && (
                          <span className="writing-entry__year notranslate" translate="no">
                            {year}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      ) : spokenWord.length > 0 ? null : (
        <div className="works-page__empty">
          <p>Poetry will appear here.</p>
          <span>No poetry has been published yet.</span>
        </div>
      )}
    </main>
  )
}
