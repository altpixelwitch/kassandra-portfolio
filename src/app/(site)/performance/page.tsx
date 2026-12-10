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
    <main className="works-page inner-page writing-page performance-page">
      <PortfolioHeader />
      <div className="performance-meteor-sky" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => {
          const fraction = (n: number) => n - Math.floor(n)
          const x = fraction(i * .61803398875 + .13)
          const y = fraction(i * .41421356237 + .29)
          return (
            <span className="performance-meteor-slot" key={i} style={{
              left: `${-8 + x * 86}vw`,
              top: `${18 + y * 90}vh`,
              rotate: `${-20 - (i * 17 % 20)}deg`,
              width: `${55 + (i * 31 % 100)}px`,
            }}>
              <span className="performance-meteor-trail" style={{
                animationDelay: `${-(i * .71)}s`,
                animationDuration: `${9 + (i * 13 % 9) * .8}s`,
              }} />
            </span>
          )
        })}
      </div>
      <section className="works-page__intro writing-page__intro">
        <h1>Performance Art</h1>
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
      <style>{`
        .performance-page { isolation: isolate; position: relative; }
        .performance-page .performance-meteor-sky { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; }
        .performance-meteor-slot { position: absolute; height: 1px; transform-origin: left center; }
        .performance-meteor-trail { position: absolute; inset: 0; opacity: 0; background: linear-gradient(90deg, transparent, #dddfe82b 40%, #f5f0e4aa 88%, #fff); animation: performance-meteor-pass 12s linear infinite; }
        .performance-meteor-trail::after { content: ''; position: absolute; right: 0; top: -1px; width: 2.5px; height: 2.5px; background: #fff; border-radius: 50%; box-shadow: 0 0 5px 1px #e5e5ef77; }
        @keyframes performance-meteor-pass {
          0% { transform: translateX(0); opacity: 0; }
          2% { opacity: .85; }
          7% { opacity: .95; }
          13% { transform: translateX(48vw); opacity: 0; }
          100% { transform: translateX(48vw); opacity: 0; }
        }
        @media (max-width: 700px) {
          .performance-meteor-slot { max-width: 95px; }
          .performance-meteor-trail::after { box-shadow: 0 0 3px #e5e5ef88; }
        }
        @media (prefers-reduced-motion: reduce) { .performance-page .performance-meteor-sky { display: none; } }
      `}</style>
    </main>
  )
}
