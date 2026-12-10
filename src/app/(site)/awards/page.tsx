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
          <svg className="awards-eclipse__art" viewBox="0 0 500 500" fill="none">
            <defs>
              <radialGradient id="eclipse-halo">
                <stop offset=".43" stopColor="#dfb8a2" stopOpacity=".52" />
                <stop offset=".48" stopColor="#c36b65" stopOpacity=".28" />
                <stop offset=".62" stopColor="#803446" stopOpacity=".14" />
                <stop offset="1" stopColor="#3d1420" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="eclipse-photosphere">
                <stop stopColor="#b16c59" />
                <stop offset=".67" stopColor="#9d4b3d" />
                <stop offset=".94" stopColor="#623029" />
                <stop offset="1" stopColor="#c08c70" />
              </radialGradient>
              <filter id="eclipse-plasma" x="-35%" y="-35%" width="170%" height="170%">
                <feTurbulence type="fractalNoise" baseFrequency=".027 .041" numOctaves="3" seed="19" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="19" xChannelSelector="R" yChannelSelector="G" />
                <feGaussianBlur stdDeviation="1.5" />
              </filter>
              <filter id="eclipse-grain" x="0%" y="0%" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency=".38" numOctaves="3" seed="8" />
                <feColorMatrix type="saturate" values="0" />
                <feComponentTransfer><feFuncA type="linear" slope=".27" /></feComponentTransfer>
                <feComposite in2="SourceGraphic" operator="in" />
                <feBlend in2="SourceGraphic" mode="soft-light" />
              </filter>
              <clipPath id="eclipse-disc"><circle cx="250" cy="250" r="109" /></clipPath>
              <radialGradient id="eclipse-ray-fade">
                <stop offset=".42" stopColor="white" />
                <stop offset=".57" stopColor="white" stopOpacity=".78" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="eclipse-ray-mask"><circle cx="250" cy="250" r="239" fill="url(#eclipse-ray-fade)" /></mask>
            </defs>
            <circle cx="250" cy="250" r="235" fill="url(#eclipse-halo)" />
            <g className="awards-eclipse__corona" mask="url(#eclipse-ray-mask)" filter="url(#eclipse-plasma)">
              {Array.from({ length: 118 }, (_, i) => {
                const a = i * Math.PI * 2 / 118 + Math.sin(i * 9.19) * .025
                const fan = .35 + .65 * Math.pow(Math.abs(Math.cos(a - .23)), 3)
                const length = 14 + fan * (28 + 73 * (.5 + .5 * Math.sin(i * 17.71)))
                const bend = Math.sin(i * 2.81) * .19
                const point = (radius: number, angle: number) => `${250 + radius * Math.cos(angle)} ${250 + radius * Math.sin(angle)}`
                return <path key={i} d={`M ${point(106,a)} Q ${point(125+length*.28,a+bend*.35)} ${point(109+length,a+bend)}`} stroke={i%5===0 ? '#e5bd9e' : i%3===0 ? '#a95052' : '#b78274'} strokeWidth={.7+(i*17%9)*.23} opacity={.22+(i*13%11)*.045} strokeLinecap="round" />
              })}
            </g>
            <circle cx="250" cy="250" r="109" fill="url(#eclipse-photosphere)" filter="url(#eclipse-grain)" clipPath="url(#eclipse-disc)" />
            <circle cx="250" cy="250" r="109" stroke="#dbb099" strokeWidth="1.3" opacity=".7" />
            <g className="awards-eclipse__moon"><circle cx="250" cy="250" r="108.5" fill="#09080b" /></g>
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
        .awards-eclipse__scene { position: absolute; width: clamp(300px, 43vw, 580px); aspect-ratio: 1; left: 50%; top: clamp(140px, 17vw, 240px); transform: translateX(-50%); opacity: .82; }
        .awards-eclipse__art { display: block; width: 100%; height: 100%; overflow: visible; }
        .awards-eclipse__corona { transform-origin: 250px 250px; animation: awards-eclipse-breathe 24s ease-in-out infinite; }
        .awards-eclipse__moon { animation: awards-eclipse-cross 24s ease-in-out infinite; }
        .awards-page .works-page__intro, .awards-page .awards-page__table { position: relative; z-index: 1; }
        .awards-page .awards-page__table { text-shadow: 0 1px 4px #000, 0 0 10px #000; }
        @keyframes awards-eclipse-cross { 0%,100% { transform: translateX(-84px); } 37%,58% { transform: translateX(0); } 83% { transform: translateX(84px); } 91% { opacity: 0; } 96% { opacity: 0; } }
        @keyframes awards-eclipse-breathe { 0%,100% { opacity: .58; transform: scale(.97); } 37%,58% { opacity: 1; transform: scale(1.025); } 83% { opacity: .6; transform: scale(.98); } }
        @media (max-width: 700px) {
          .awards-eclipse__scene { width: min(110vw, 420px); top: 155px; }
          .awards-eclipse__corona { filter: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .awards-page .awards-eclipse { display: none; }
        }
      `}</style>
    </main>
  )
}
