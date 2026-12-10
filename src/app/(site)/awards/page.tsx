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
      {/* A total eclipse behind the heading (Emma, 10 Dec: "make it better"):
          the moon covers the sun completely, leaving a thin pale ring, a soft
          oxblood glow and fine streamers of corona; now and then a bright
          "diamond ring" flashes on its edge. It sits behind the title and fades
          out before the table, so the awards always read clearly. */}
      <div className="awards-eclipse" aria-hidden="true">
        <div className="awards-eclipse__scene">
          <svg className="awards-eclipse__art" viewBox="0 0 500 500" fill="none">
            <defs>
              <radialGradient id="eclipse-glow">
                <stop offset=".42" stopColor="#f3dccb" stopOpacity="0" />
                <stop offset=".445" stopColor="#f3dccb" stopOpacity=".75" />
                <stop offset=".5" stopColor="#d98a86" stopOpacity=".34" />
                <stop offset=".62" stopColor="#8e2638" stopOpacity=".2" />
                <stop offset=".8" stopColor="#4a0e1a" stopOpacity=".08" />
                <stop offset="1" stopColor="#200407" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="eclipse-streamer-fade">
                <stop offset=".44" stopColor="white" />
                <stop offset=".62" stopColor="white" stopOpacity=".6" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="eclipse-streamer-mask"><circle cx="250" cy="250" r="245" fill="url(#eclipse-streamer-fade)" /></mask>
              <filter id="eclipse-soft" x="-30%" y="-30%" width="160%" height="160%">
                <feTurbulence type="fractalNoise" baseFrequency=".02 .035" numOctaves="2" seed="7" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
                <feGaussianBlur stdDeviation=".8" />
              </filter>
              <radialGradient id="eclipse-diamond">
                <stop stopColor="#fff8ee" />
                <stop offset=".25" stopColor="#ffe9d6" stopOpacity=".8" />
                <stop offset="1" stopColor="#ffd9c4" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle className="awards-eclipse__glow" cx="250" cy="250" r="245" fill="url(#eclipse-glow)" />
            <g className="awards-eclipse__corona" mask="url(#eclipse-streamer-mask)" filter="url(#eclipse-soft)">
              {Array.from({ length: 72 }, (_, i) => {
                const a = (i * Math.PI * 2) / 72 + Math.sin(i * 7.3) * 0.03
                // longer streamers along a slanted axis, like a real corona
                const reach = 0.3 + 0.7 * Math.pow(Math.abs(Math.cos(a - 0.5)), 2.4)
                const length = 18 + reach * (40 + 70 * (0.5 + 0.5 * Math.sin(i * 12.9)))
                const bend = Math.sin(i * 3.1) * 0.08
                const at = (r: number, t: number) => `${(250 + r * Math.cos(t)).toFixed(1)} ${(250 + r * Math.sin(t)).toFixed(1)}`
                return (
                  <path
                    key={i}
                    d={`M ${at(110, a)} Q ${at(120 + length * 0.45, a + bend * 0.4)} ${at(110 + length, a + bend)}`}
                    stroke={i % 4 === 0 ? '#f1d6c4' : '#c46a6e'}
                    strokeWidth={0.45 + ((i * 7) % 5) * 0.14}
                    opacity={0.16 + ((i * 11) % 7) * 0.035}
                    strokeLinecap="round"
                  />
                )
              })}
            </g>
            <circle cx="250" cy="250" r="109" fill="#050407" />
            <circle cx="250" cy="250" r="109.6" stroke="#f6e3d4" strokeWidth=".9" opacity=".75" />
            <g className="awards-eclipse__diamond">
              <circle cx="327" cy="173" r="22" fill="url(#eclipse-diamond)" />
              <circle cx="327" cy="173" r="2.2" fill="#fffaf2" />
            </g>
          </svg>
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
        /* behind the heading, fading away before the table */
        .awards-eclipse__scene {
          position: absolute; left: 50%; top: clamp(-20px, 1vw, 30px);
          width: clamp(340px, 36vw, 520px); aspect-ratio: 1; transform: translateX(-50%);
          opacity: .62;
          -webkit-mask-image: linear-gradient(to bottom, #000 52%, transparent 82%);
          mask-image: linear-gradient(to bottom, #000 52%, transparent 82%);
        }
        .awards-eclipse__art { display: block; width: 100%; height: 100%; overflow: visible; }
        .awards-eclipse__corona, .awards-eclipse__glow { transform-origin: 250px 250px; }
        .awards-eclipse__corona { animation: awards-eclipse-breathe 18s ease-in-out infinite; }
        .awards-eclipse__glow { animation: awards-eclipse-glow 18s ease-in-out infinite; }
        .awards-eclipse__diamond { opacity: 0; transform-origin: 327px 173px; animation: awards-eclipse-diamond 18s ease-in-out infinite; }
        .awards-page .works-page__intro, .awards-page .awards-page__table { position: relative; z-index: 1; }
        @keyframes awards-eclipse-breathe { 0%,100% { opacity: .75; transform: scale(.985) rotate(0deg); } 50% { opacity: 1; transform: scale(1.02) rotate(1.5deg); } }
        @keyframes awards-eclipse-glow { 0%,100% { opacity: .85; } 50% { opacity: 1; } }
        @keyframes awards-eclipse-diamond { 0%,78%,100% { opacity: 0; transform: scale(.6); } 84% { opacity: 1; transform: scale(1); } 90% { opacity: 0; transform: scale(.7); } }
        @media (max-width: 700px) {
          .awards-eclipse__scene { width: min(96vw, 400px); top: 10px; }
          .awards-eclipse__corona { filter: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .awards-eclipse__corona, .awards-eclipse__glow, .awards-eclipse__diamond { animation: none; }
        }
      `}</style>
    </main>
  )
}
