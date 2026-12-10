import type { Metadata } from 'next'
import PortfolioHeader from '../components/PortfolioHeader'
import SpokenWordVideo from '../components/SpokenWordVideo'
import { getPerformances } from '@/lib/performances'

export const metadata: Metadata = {
  title: 'Performance Art | Kassandra Stanley Shostle',
  description: 'Performance by Kassandra Stanley Shostle.',
}

/* Kass's performance videos (Emma, 10 Dec), laid out and played exactly like
   the Poetry page's videos: the site's own player, with subtitles under CC */
export default async function PerformancePage() {
  const performances = await getPerformances()

  return (
    <main className="works-page inner-page writing-page">
      <PortfolioHeader />
      <section className="works-page__intro writing-page__intro">
        <h1>Performance Art</h1>
        <span>Performance by Kassandra Stanley Shostle</span>
      </section>

      {performances.length > 0 ? (
        <section aria-label="Performance Art" className="spoken-word" data-zoom>
          <ol className="spoken-word__list">
            {performances.map((item) => (
              <li className="spoken-word__item" key={item.id}>
                <SpokenWordVideo id={`p${item.id}`} src={item.video} title={item.title} />
                <h3 className="spoken-word__title">{item.title}</h3>
                {item.caption && <p className="spoken-word__synopsis">{item.caption}</p>}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="works-page__empty">
          <p>Performances will appear here.</p>
        </div>
      )}
    </main>
  )
}
