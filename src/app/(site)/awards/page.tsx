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
      <div className="awards-constellations" aria-hidden="true">
        {[
          { name: 'Ophiuchus', points: [[110,15],[52,75],[160,75],[38,155],[178,150],[77,226],[142,238],[35,270],[190,265]], edges: [[0,1],[0,2],[1,3],[2,4],[3,5],[4,6],[5,6],[5,7],[6,8]] },
          { name: 'Sagittarius', points: [[105,22],[70,73],[137,79],[108,134],[49,125],[14,170],[52,194],[127,184],[174,154],[184,205],[225,224],[144,247],[94,258]], edges: [[0,1],[0,2],[1,4],[2,3],[3,4],[4,5],[5,6],[6,7],[7,3],[3,8],[8,9],[9,7],[9,10],[7,11],[11,12]] },
        ].map(({ name, points, edges }, index) => (
          <svg key={name} className={`awards-constellation awards-constellation--${index}`} viewBox="0 0 240 290" fill="none">
            {edges.map(([a,b], i) => (
              <path key={i} className="awards-constellation__line" pathLength="1" d={`M${points[a][0]} ${points[a][1]} L${points[b][0]} ${points[b][1]}`} style={{ animationDelay: `${i*.12 + index*3}s` }} />
            ))}
            {points.map(([x,y], i) => (
              <g key={i} className="awards-constellation__star" style={{ animationDelay: `${i*.09 + index*3}s` }}>
                <circle cx={x} cy={y} r={i%4===0 ? 2.5 : 1.65} fill="#eee4d5" />
              </g>
            ))}
          </svg>
        ))}
      </div>
      <style>{`
        .awards-page { position: relative; isolation: isolate; }
        .awards-constellations { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; }
        .awards-constellation { position: absolute; top: 110px; width: clamp(130px, 20vw, 320px); height: auto; opacity: .48; }
        .awards-constellation--0 { left: 0; }
        .awards-constellation--1 { right: 0; top: 145px; }
        .awards-constellation__line { stroke: #b4cbbd; stroke-width: .7; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; animation: awards-constellation-draw 16s ease-in-out infinite; }
        .awards-constellation__star { opacity: .23; animation: awards-constellation-light 16s ease-in-out infinite; }
        @keyframes awards-constellation-draw { 0%, 9%, 85%, 100% { stroke-dashoffset: 1; opacity: 0; } 27%, 57% { stroke-dashoffset: 0; opacity: .9; } 75% { stroke-dashoffset: 0; opacity: 0; } }
        @keyframes awards-constellation-light { 0%, 85%, 100% { opacity: .23; } 12%, 58% { opacity: 1; } }
        @media (max-width: 700px) {
          .awards-constellation { width: 34vw; top: 55px; opacity: .33; }
          .awards-constellation--0 { left: -5vw; }
          .awards-constellation--1 { right: -5vw; top: 75px; }
        }
        @media (prefers-reduced-motion: reduce) { .awards-constellations { display: none; } }
      `}</style>
    </main>
  )
}
