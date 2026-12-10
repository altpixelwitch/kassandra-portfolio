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
        {/* Principal stars projected from J2000 coordinates, north up/east left. */}
        {[{"name":"Ophiuchus","points":[[62.1,18,3],[48.4,69.8,2.6],[165,86.6,2],[191.6,123.4,2.6],[154.9,168,2.7],[101.6,201.4,2.8],[82.9,261.6,2.3],[93.6,272,1.8]],"edges":[[0,1],[0,2],[2,3],[3,4],[4,5],[5,1],[5,6],[5,7]]},{"name":"Sagittarius","points":[[151.3,112.3,2.6],[173.6,175.6,2.6],[222,184.1,2.5],[163.4,240.9,3.2],[40.8,176.3,2.7],[64.3,124.9,3],[18,49.1,2.6],[196.6,49.7,2],[27,144.6,2.3],[94.9,134.8,2.4]],"edges":[[0,1],[1,2],[2,3],[3,1],[3,4],[4,9],[9,1],[9,0],[9,5],[5,8],[8,4],[5,6],[0,7]]}].map(({ name, points, edges }, index) => (
          <svg key={name} className={`awards-constellation awards-constellation--${index}`} viewBox="0 0 240 290" fill="none">
            {edges.map(([a,b], i) => (
              <path key={i} className="awards-constellation__line" pathLength="1" d={`M${points[a][0]} ${points[a][1]} L${points[b][0]} ${points[b][1]}`} style={{ animationDelay: `${i*.12 + index*3}s` }} />
            ))}
            {points.map(([x,y,radius], i) => (
              <g key={i} className="awards-constellation__star" style={{ animationDelay: `${i*.09 + index*3}s` }}>
                <circle cx={x} cy={y} r={radius * 2.8} fill="#dcecff" opacity=".12" className="awards-constellation__halo" />
                <circle cx={x} cy={y} r={radius} fill="#f4f5ff" />
                <circle cx={x} cy={y} r={radius * .42} fill="#fff" />
              </g>
            ))}
          </svg>
        ))}
      </div>
      <style>{`
        .awards-page { position: relative; isolation: isolate; }
        .awards-constellations { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: -1; }
        .awards-constellation { position: absolute; top: 110px; width: clamp(160px, 24vw, 350px); height: auto; opacity: .85; overflow: visible; }
        .awards-constellation--0 { left: 0; }
        .awards-constellation--1 { right: 0; top: auto; bottom: 12px; }
        .awards-constellation__line { stroke: #d7e8f3; stroke-width: .85; filter: drop-shadow(0 0 3px #b4d7ff); stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; animation: awards-constellation-draw 16s ease-in-out infinite; }
        .awards-constellation__halo { filter: blur(3px); }
        .awards-constellation__star { filter: drop-shadow(0 0 4px #e2edff); opacity: .23; animation: awards-constellation-light 16s ease-in-out infinite; }
        @keyframes awards-constellation-draw { 0%, 9%, 85%, 100% { stroke-dashoffset: 1; opacity: 0; } 27%, 57% { stroke-dashoffset: 0; opacity: .9; } 75% { stroke-dashoffset: 0; opacity: 0; } }
        @keyframes awards-constellation-light { 0%, 85%, 100% { opacity: .23; } 12%, 58% { opacity: 1; } }
        @media (max-width: 700px) {
          .awards-constellation { width: 39vw; top: 55px; opacity: .70; }
          .awards-constellation--0 { left: -5vw; }
          .awards-constellation--1 { right: 0; top: auto; bottom: 5px; }
        }
        @media (prefers-reduced-motion: reduce) { .awards-constellations { display: none; } }
      `}</style>
    </main>
  )
}
