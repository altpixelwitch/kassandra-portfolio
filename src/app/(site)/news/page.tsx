import type { Metadata } from 'next'
import Image from 'next/image'
import PortfolioHeader from '../components/PortfolioHeader'
import { getPublishedNews } from '@/lib/content'
import type { Media } from '@/payload-types'

export const metadata: Metadata = {
  title: 'News | Kassandra Stanley Shostle',
  description: 'Latest news and announcements from Kassandra Stanley Shostle.',
}

function asMedia(value: number | string | Media | null | undefined) {
  return value && typeof value === 'object' && value.url ? value : null
}

function NewsSpiders() {
  const spider = () => (
    <svg viewBox="0 0 40 40" width="27" height="27" fill="none">
      {[0, 1].map((mirror) => (
        <g key={mirror} transform={mirror ? 'translate(40 0) scale(-1 1)' : undefined}>
          {['M17 15 Q12 11 10 7 L3 10','M16 18 Q11 12 7 13 L1 19','M16 21 Q11 22 7 24 L2 31','M17 24 Q14 28 12 33 L5 37'].map((d, i) => (
            <path key={i} d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className={'news-scuttle-leg leg-' + ((i + mirror) % 2)} />
          ))}
        </g>
      ))}
      <ellipse cx="20" cy="24" rx="5.6" ry="7.5" fill="currentColor" />
      <ellipse cx="20" cy="15" rx="4" ry="4.5" fill="currentColor" />
    </svg>
  )
  return (
    <div className="news-scuttle" aria-hidden="true">
      <style>{`
        .news-scuttle {position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:3;color:var(--bone);}
        .news-scuttle-run {position:absolute;left:0;top:0;animation:news-scuttle-chaos var(--duration) linear var(--delay) infinite backwards;opacity:0;}
        .news-scuttle-run svg {display:block;transform:rotate(var(--heading));animation:news-scuttle-turn var(--duration) linear var(--delay) infinite;}
        @keyframes news-scuttle-chaos {
          0% {transform:translate(var(--x0),var(--y0));opacity:0}
          5% {opacity:.85}
          23% {transform:translate(var(--x1),var(--y1));opacity:.85}
          29% {transform:translate(var(--x1),var(--y1));opacity:.85}
          48% {transform:translate(var(--x2),var(--y2));opacity:.85}
          72% {transform:translate(var(--x3),var(--y3));opacity:.85}
          77% {transform:translate(var(--x3),var(--y3));opacity:.85}
          96% {opacity:.85}
          100% {transform:translate(var(--x4),var(--y4));opacity:0}
        }
        @keyframes news-scuttle-turn {
          0%,22% {transform:rotate(var(--a0))}
          28%,47% {transform:rotate(var(--a1))}
          48%,71% {transform:rotate(var(--a2))}
          77%,100% {transform:rotate(var(--a3))}
        }
        .news-scuttle-leg {transform-origin:20px 20px;animation:news-scuttle-legs .16s ease-in-out infinite alternate;}
        .news-scuttle-leg.leg-1 {animation-direction:alternate-reverse;}
        .news-scuttle-pair {position:absolute;width:27px;height:27px;}
        .news-scuttle-pair > span {position:absolute;inset:0;animation:news-scuttle-kiss 18s ease-in-out infinite backwards;animation-delay:var(--delay);}
        .news-scuttle-pair > span:nth-child(2) {animation-name:news-scuttle-kiss-other;}
        .news-scuttle-pair > span:first-child svg {transform:rotate(90deg);}
        .news-scuttle-pair > span:nth-child(2) svg {transform:rotate(-90deg);}
        .news-scuttle-heart {position:absolute;left:10px;top:0;color:#a52e42;opacity:0;animation:news-scuttle-love 18s ease-out infinite backwards;animation-delay:var(--delay);}
        @keyframes news-scuttle-cross {0%{transform:translate(0,0);opacity:0} 5%{opacity:.8} 25%{transform:translate(26vw,-15px)} 50%{transform:translate(52vw,12px)} 75%{transform:translate(78vw,-10px)} 95%{opacity:.8} 100%{transform:translate(calc(100vw + 70px),0);opacity:0}}
        @keyframes news-scuttle-back {0%{transform:translate(0,0);opacity:0} 5%{opacity:.8} 25%{transform:translate(-26vw,15px)} 50%{transform:translate(-52vw,-12px)} 75%{transform:translate(-78vw,10px)} 95%{opacity:.8} 100%{transform:translate(calc(-100vw - 70px),0);opacity:0}}
        @keyframes news-scuttle-legs {from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
        @keyframes news-scuttle-kiss {0%,8%{transform:translateX(-130px);opacity:0} 12%{opacity:1} 32%,43%{transform:translateX(-10px);opacity:1} 65%,100%{transform:translate(-120px,40px);opacity:0}}
        @keyframes news-scuttle-kiss-other {0%,8%{transform:translateX(130px);opacity:0} 12%{opacity:1} 32%,43%{transform:translateX(10px);opacity:1} 65%,100%{transform:translate(120px,40px);opacity:0}}
        @keyframes news-scuttle-love {0%,32%{opacity:0;transform:translateY(0) scale(.3)} 36%{opacity:1;transform:translateY(-8px) scale(1)} 47%{opacity:1;transform:translateY(-44px) scale(1.1)} 50%,100%{opacity:0;transform:translateY(-55px) scale(0)}}
        @media(max-width:899px),(orientation:portrait),(prefers-reduced-motion:reduce){.news-scuttle{display:none}}
      `}</style>
      {[{"p":[[-5,12],[73,74],[36,29],[84,27],[52,-6]],"a":[117,-52,88,-56],"d":14,"delay":-4.2},{"p":[[105,82],[73,94],[27,67],[15,43],[56,-6]],"a":[256,-69,-38,52],"d":9,"delay":-9.7},{"p":[[86,-6],[92,47],[19,89],[17,93],[49,106]],"a":[170,249,218,105],"d":16,"delay":-4.9},{"p":[[23,106],[36,79],[45,85],[45,32],[94,-6]],"a":[37,113,0,63],"d":7,"delay":-4},{"p":[[-5,70],[57,38],[10,30],[50,64],[16,-6]],"a":[71,-84,119,-37],"d":13,"delay":-1.8},{"p":[[105,78],[20,40],[31,54],[50,39],[22,-6]],"a":[-74,130,63,-44],"d":14,"delay":-5.5},{"p":[[8,-6],[68,93],[73,66],[46,91],[63,106]],"a":[137,16,239,120],"d":10,"delay":-9.5},{"p":[[65,106],[72,36],[24,71],[72,24],[-5,87]],"a":[9,245,58,242],"d":11,"delay":-6},{"p":[[-5,86],[70,43],[94,74],[77,37],[31,-6]],"a":[70,130,-35,-59],"d":13,"delay":-7.1},{"p":[[105,83],[91,92],[67,84],[58,88],[-5,71]],"a":[247,-78,254,-80],"d":12,"delay":-2.8},{"p":[[30,-6],[46,91],[14,24],[66,67],[105,65]],"a":[166,-36,118,88],"d":13,"delay":-8.9},{"p":[[50,106],[52,70],[63,80],[28,56],[-5,89]],"a":[5,121,-66,237],"d":11,"delay":-9.7},{"p":[[-5,13],[84,76],[12,52],[52,63],[105,19]],"a":[115,-78,100,62],"d":10,"delay":-2.6},{"p":[[105,64],[15,73],[53,74],[61,57],[29,-6]],"a":[266,91,36,-38],"d":15,"delay":-6.7},{"p":[[25,-6],[83,90],[65,59],[89,86],[-5,41]],"a":[137,-42,126,-73],"d":9,"delay":-10.9},{"p":[[95,106],[76,62],[87,95],[68,33],[10,-6]],"a":[-34,153,-25,-66],"d":10,"delay":-2.4},{"p":[[-5,76],[39,55],[74,53],[27,92],[105,72]],"a":[73,88,242,81],"d":9,"delay":-6.8},{"p":[[105,32],[29,90],[53,58],[83,51],[-5,91]],"a":[244,49,81,254],"d":13,"delay":-5.6},{"p":[[4,-6],[66,31],[48,78],[15,38],[94,106]],"a":[111,211,-52,119],"d":17,"delay":-10.7},{"p":[[62,106],[74,68],[16,36],[39,80],[105,31]],"a":[26,-70,141,64],"d":10,"delay":-3.6},{"p":[[-5,35],[79,28],[30,50],[58,57],[52,106]],"a":[87,254,99,191],"d":13,"delay":-9.6},{"p":[[105,92],[14,22],[87,29],[31,29],[7,106]],"a":[-63,94,270,206],"d":12,"delay":-0.9},{"p":[[85,-6],[55,30],[58,84],[57,22],[-5,20]],"a":[232,175,-1,-89],"d":9,"delay":-9.5},{"p":[[80,106],[25,37],[11,75],[51,72],[105,42]],"a":[-51,210,87,70],"d":11,"delay":-1.7},{"p":[[-5,26],[87,96],[90,18],[29,74],[45,106]],"a":[116,3,239,142],"d":13,"delay":-8.9},{"p":[[105,23],[41,65],[13,81],[55,93],[13,-6]],"a":[247,250,101,-33],"d":9,"delay":-9.8},{"p":[[60,-6],[84,94],[59,40],[31,89],[-5,46]],"a":[160,-35,221,-52],"d":13,"delay":-11.5},{"p":[[78,106],[42,56],[46,37],[79,63],[49,-6]],"a":[-48,18,117,-34],"d":10,"delay":-1.8}].map(({p,a,d,delay},i) => (
        <div key={i} className="news-scuttle-run" style={{'--duration':d+'s','--delay':delay+'s','--heading':a[0]+'deg',...Object.fromEntries(p.flatMap(([x,y],j)=>[['--x'+j,x+'vw'],['--y'+j,y+'vh']])),...Object.fromEntries(a.map((v,j)=>['--a'+j,v+'deg']))} as import('react').CSSProperties}>{spider()}</div>
      ))}
      {[{x:25,y:62,d:1},{x:69,y:75,d:6},{x:48,y:87,d:11},{x:82,y:42,d:3},{x:16,y:82,d:9}].map(({x,y,d}) => (
        <div key={x} className="news-scuttle-pair" style={{left:x+'%',top:y+'%','--delay':d+'s'} as import('react').CSSProperties}>
          <span>{spider()}</span><span>{spider()}</span>
          <svg className="news-scuttle-heart" width="13" height="13" viewBox="0 0 20 20"><path fill="currentColor" d="M10 17.5C8.3 15.7 2.4 11.7 2.4 7.6C2.4 3 7.8 2 10 6C12.2 2 17.6 3 17.6 7.6C17.6 11.7 11.7 15.7 10 17.5Z"/></svg>
        </div>
      ))}
    </div>
  )
}

export default async function NewsPage() {
  const posts = await getPublishedNews()

  return (
    <main className="works-page inner-page">
      <PortfolioHeader />
      <NewsSpiders />
      <section className="works-page__intro">
        <h1>News</h1>
        <span style={{ color: 'var(--emerald-bright)' }}>Journal</span>
      </section>
      {posts.length > 0 ? (
        <div className="awards-page__table">
          <table className="awards-table news-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">News</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const image = asMedia(post.mainImage)
                return (
                  <tr key={post.id}>
                    <td className="awards-table__year">
                      <time dateTime={post.date || post.createdAt}>
                        {new Intl.DateTimeFormat('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        }).format(new Date(post.date || post.createdAt))}
                      </time>
                    </td>
                    <th scope="row">
                      {post.headline}
                      {post.summary && <p style={{ fontWeight: 400, margin: '8px 0 0' }}>{post.summary}</p>}
                      {image && (
                        <div style={{ position: 'relative', width: 'min(100%, 520px)', aspectRatio: '16 / 9', marginTop: 12, overflow: 'hidden', borderRadius: 12 }}>
                          <Image alt={image.alt} fill sizes="(min-width: 900px) 520px, 90vw" src={image.url!} style={{ objectFit: 'cover' }} />
                        </div>
                      )}
                    </th>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="works-page__empty">
          <p>News will appear here.</p>
          <span>No updates have been published yet.</span>
        </div>
      )}
    </main>
  )
}
