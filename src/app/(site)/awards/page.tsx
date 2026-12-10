import type { Metadata } from 'next'
import AwardsTable, { SAMPLE_AWARDS, toAwardRow } from '../components/AwardsTable'
import PortfolioHeader from '../components/PortfolioHeader'
import { getPublishedAwards } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Festivals & Awards | Kassandra Stanley Shostle',
  description: 'Festival selections, awards, nominations, and professional recognition.',
}

export default async function AwardsPage() {
  const awards = await getPublishedAwards()

  return (
    <main className="works-page inner-page awards-page">
      <PortfolioHeader />
      <div className="awards-eclipse" aria-hidden="true">
        <div className="awards-eclipse__scene">
          <div className="awards-eclipse__atmosphere" />
          <div className="awards-eclipse__corona" />
          <div className="awards-eclipse__sun" />
          <div className="awards-eclipse__moon" />
          {Array.from({ length: 28 }, (_, i) => {
            const angle = i * 137.508 * Math.PI / 180
            const radius = 110 + (i * 17 % 65)
            return <span key={i} className="awards-eclipse__spark" style={{
              left: `${50 + Math.cos(angle)*32}%`,
              top: `${50 + Math.sin(angle)*32}%`,
              translate: `${Math.cos(angle)*radius/4}px ${Math.sin(angle)*radius/4}px`,
              animationDelay: `${-(i*0.47)}s`,
              animationDuration: `${3+(i%7)*0.6}s`,
            }} />
          })}
        </div>
      </div>

      <section className="works-page__intro">
        <p>Recognition</p>
        <h1>Festivals &amp; Awards</h1>
        <span>Selections · Nominations · Awards</span>
      </section>
      {/* every published award as a table (the homepage shows the top five);
          until any are published, the two from Kass's biography */}
      <section className="awards-page__table">
        <AwardsTable rows={awards.length > 0 ? awards.map(toAwardRow) : SAMPLE_AWARDS} />
      </section>
      <style>{`
        .awards-page { position: relative; isolation: isolate; }
        .awards-page .awards-eclipse { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; }
        .awards-eclipse__scene { position: absolute; width: clamp(260px, 38vw, 520px); aspect-ratio: 1; left: 50%; top: clamp(120px, 15vw, 205px); transform: translateX(-50%); }
        .awards-eclipse__scene > div { position: absolute; border-radius: 50%; }
        .awards-eclipse__atmosphere { inset: -35%; background: radial-gradient(circle, #5b101e 0%, #360a14 25%, #130509 48%, transparent 69%); opacity: .85; animation: awards-eclipse-breathe 18s ease-in-out infinite; }
        .awards-eclipse__corona { inset: 11%; background: repeating-conic-gradient(from 14deg, #eac3a9 0deg, #bc3445 2deg, transparent 5deg, #7d1429 8deg, transparent 12deg, #e0a58e 15deg); mask-image: radial-gradient(circle, transparent 0 48%, #000 53%, #0009 63%, transparent 73%); opacity: .85; filter: blur(2px); animation: awards-eclipse-breathe 18s ease-in-out infinite; }
        .awards-eclipse__sun { inset: 23%; background: radial-gradient(circle at 44% 38%, #8c2336, #a62c40 45%, #6e1020 76%, #ffd1ab 98%); box-shadow: 0 0 4px 2px #f0b39b, 0 0 17px 5px #bd344c, 0 0 56px 12px #831b32; }
        .awards-eclipse__moon { inset: 23.6%; background: radial-gradient(circle at 40% 35%, #100b10, #050405 73%); box-shadow: inset 0 0 15px #200b11; animation: awards-eclipse-cross 18s cubic-bezier(.45,.05,.55,.95) infinite; }
        .awards-eclipse__spark { position: absolute; width: 2px; height: 2px; background: #f7d7bf; border-radius: 50%; box-shadow: 0 0 5px #ef7884; animation: awards-eclipse-spark 4s ease-in-out infinite; }
        .awards-page .works-page__intro, .awards-page .awards-page__table { position: relative; z-index: 1; }
        .awards-page .awards-page__table { text-shadow: 0 1px 5px #000, 0 0 12px #000; }
        @keyframes awards-eclipse-cross { 0%,100% { transform: translateX(-60%); } 28% { transform: translateX(0); } 55% { transform: translateX(0); } 78% { transform: translateX(60%); } }
        @keyframes awards-eclipse-breathe { 0%,100% { transform: scale(.92); opacity: .5; } 30%,55% { transform: scale(1.1); opacity: 1; } 78% { transform: scale(.98); opacity: .65; } }
        @keyframes awards-eclipse-spark { 0%,100% { opacity: 0; scale: .4; } 35% { opacity: .9; scale: 1; } 75% { opacity: .15; scale: .7; } }
        @media (max-width: 700px) {
          .awards-eclipse__scene { width: min(92vw, 380px); top: 150px; }
          .awards-eclipse__corona { filter: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .awards-page .awards-eclipse { display: none; }
        }
      `}</style>
    </main>
  )
}
