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
      <div className="awards-eclipse" aria-hidden="true">
        <div className="awards-eclipse__scene">
          <svg className="awards-eclipse__art" viewBox="0 0 500 500" fill="none">
            <defs>
              <radialGradient id="eclipse-sun">
                <stop stopColor="#b7775b" />
                <stop offset=".65" stopColor="#a35c45" />
                <stop offset=".94" stopColor="#753e32" />
                <stop offset="1" stopColor="#e3b698" />
              </radialGradient>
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
            <circle cx="250" cy="250" r="109" fill="url(#eclipse-sun)" />
            <circle cx="250" cy="250" r="109.6" stroke="#f6e3d4" strokeWidth=".9" opacity=".75" />
            <g className="awards-eclipse__moon"><circle cx="250" cy="250" r="111" fill="#050407" /></g>
            <g className="awards-eclipse__diamond">
              <circle cx="327" cy="173" r="22" fill="url(#eclipse-diamond)" />
              <circle cx="327" cy="173" r="2.2" fill="#fffaf2" />
            </g>
          </svg>
        </div>
      </div>

      <style>{`
        .awards-page .awards-eclipse {
          position: relative; width: 100%; height: clamp(250px, 30vw, 400px);
          overflow: hidden; pointer-events: none; margin: 12px auto 0;
          display: grid; place-items: center;
        }
        .awards-eclipse__scene {
          position: relative; width: clamp(260px, 33vw, 440px); aspect-ratio: 1;
          opacity: .30;
        }
        .awards-eclipse__art { display: block; width: 100%; height: 100%; overflow: hidden; }
        .awards-eclipse__moon { animation: awards-eclipse-transit 30s linear infinite; }
        .awards-eclipse__corona, .awards-eclipse__glow { animation: awards-eclipse-totality 30s linear infinite; }
        .awards-eclipse__diamond { opacity: 0; animation: awards-eclipse-diamond 30s linear infinite; }
        @keyframes awards-eclipse-transit {
          0% { transform: translateX(-235px); }
          35%, 65% { transform: translateX(0); }
          100% { transform: translateX(235px); }
        }
        @keyframes awards-eclipse-totality {
          0%, 15%, 85%, 100% { opacity: .12; }
          35%, 65% { opacity: 1; }
        }
        @keyframes awards-eclipse-diamond {
          0%, 31%, 38%, 62%, 70%, 100% { opacity: 0; }
          33%, 67% { opacity: .9; }
        }
        @media (max-width: 700px) {
          .awards-page .awards-eclipse { height: 250px; }
          .awards-eclipse__scene { width: 285px; max-width: 100%; }
          .awards-eclipse__corona { filter: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .awards-eclipse__moon, .awards-eclipse__corona, .awards-eclipse__glow, .awards-eclipse__diamond { animation: none; }
        }
      `}</style>
    </main>
  )
}
