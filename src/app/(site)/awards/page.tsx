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
      <div className="awards-laurels" aria-hidden="true">
        <svg viewBox="0 0 900 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <g id="awards-laurel-branch">
              <path className="awards-laurel-stem" pathLength="1" d="M420 275 C315 254 170 175 142 42" />
              {Array.from({ length: 9 }, (_, i) => {
                const t = i / 9
                const u = 1 - t
                const x = u*u*u*420 + 3*u*u*t*315 + 3*u*t*t*170 + t*t*t*142
                const y = u*u*u*275 + 3*u*u*t*254 + 3*u*t*t*175 + t*t*t*42
                return (
                  <g key={i} className="awards-laurel-leaf" style={{ animationDelay: `${i * 0.16 + 0.5}s` }} transform={`translate(${x} ${y}) rotate(${-26 - t*45})`}>
                    <path d="M0 0 Q-37 -24 -56 -9 Q-35 12 0 0 M0 0 Q-5 -39 20 -52 Q30 -25 0 0" />
                    <circle r="2.3" fill="currentColor" stroke="none" />
                  </g>
                )
              })}
            </g>
          </defs>
          <use href="#awards-laurel-branch" />
          <use href="#awards-laurel-branch" transform="translate(900 0) scale(-1 1)" />
          {Array.from({ length: 42 }, (_, i) => {
            const x = 65 + ((i * 137) % 770)
            const y = 24 + ((i * 71) % 252)
            return <circle key={i} className="awards-laurel-star" cx={x} cy={y} r={i % 7 === 0 ? 2 : 0.9} fill="currentColor" stroke="none" style={{ animationDelay: `${(i % 12) * 0.23}s` }} />
          })}
        </svg>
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
        .awards-page .awards-laurels { position: absolute; z-index: -1; pointer-events: none; inset: 105px 0 auto; height: 330px; overflow: hidden; color: #50c878; opacity: .44; mask-image: linear-gradient(90deg,#000,transparent 47%,transparent 53%,#000); }
        .awards-laurels svg { display: block; width: min(100%, 1050px); height: 100%; margin: auto; overflow: visible; stroke: currentColor; stroke-width: 1.1; filter: drop-shadow(0 0 5px #50c878); animation: awards-laurel-cycle 18s ease-in-out infinite; }
        .awards-laurel-stem { stroke-dasharray: 1; stroke-dashoffset: 1; animation: awards-laurel-draw 18s ease-in-out infinite; }
        .awards-laurel-leaf { opacity: 0; animation: awards-laurel-leaves 18s ease-in-out infinite; }
        .awards-laurel-star { opacity: 0; transform-box: fill-box; transform-origin: center; animation: awards-laurel-dust 18s ease-in-out infinite; }
        @keyframes awards-laurel-draw { 0%, 93%, 100% { stroke-dashoffset: 1; } 16%, 65% { stroke-dashoffset: 0; } }
        @keyframes awards-laurel-leaves { 0%, 94%, 100% { opacity: 0; } 17%, 61% { opacity: 1; } 82% { opacity: 0; } }
        @keyframes awards-laurel-dust { 0%, 47%, 100% { opacity: 0; transform: translate(0,0) scale(.5); } 58% { opacity: .9; } 84% { opacity: 0; transform: translate(12px,-35px) scale(1.3); } }
        @keyframes awards-laurel-cycle { 0%,100% { opacity: .5; } 25%,55% { opacity: 1; } 85% { opacity: .15; } }
        @media (max-width: 700px) {
          .awards-page .awards-laurels { inset: 85px 0 auto; height: 220px; opacity: .5; }
          .awards-laurels svg { width: 125%; max-width: none; margin-left: -12.5%; filter: none; stroke-width: 1.6; }
        }
        @media (min-width: 701px) and (max-width: 899px) { .awards-page .awards-laurels { display: none; } }
        @media (prefers-reduced-motion: reduce) { .awards-page .awards-laurels { display: none; } }
      `}</style>
    </main>
  )
}
