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
        .news-scuttle-run {position:absolute;left:0;top:0;animation:news-scuttle-chaos 76s linear var(--delay) infinite backwards;opacity:0;}
        .news-scuttle-run svg {display:block;transform:rotate(var(--heading));animation:news-scuttle-turn 76s steps(1,end) var(--delay) infinite backwards;}
        @keyframes news-scuttle-chaos {
          0% {transform:translate(var(--x0),var(--y0));opacity:.85}
          9% {transform:translate(var(--x1),var(--y1));opacity:.85}
          11% {transform:translate(var(--x1),var(--y1));opacity:.85}
          19% {transform:translate(var(--x2),var(--y2));opacity:.85}
          27% {transform:translate(var(--x3),var(--y3));opacity:.85}
          29% {transform:translate(var(--x3),var(--y3));opacity:.85}
          48% {transform:translate(var(--x4),var(--y4));opacity:.85}
          49%,100% {transform:translate(var(--x4),var(--y4));opacity:0}
        }
        @keyframes news-scuttle-turn {
          0%,10% {transform:rotate(var(--a0))}
          11%,18% {transform:rotate(var(--a1))}
          19%,28% {transform:rotate(var(--a2))}
          29%,100% {transform:rotate(var(--a3))}
        }
        .news-scuttle-leg {transform-origin:20px 20px;animation:news-scuttle-legs .26s ease-in-out infinite alternate;}
        .news-scuttle-leg.leg-1 {animation-direction:alternate-reverse;}
        .news-scuttle-pair {position:absolute;width:27px;height:27px;}
        .news-scuttle-pair > span {position:absolute;inset:0;animation:news-scuttle-kiss 76s ease-in-out infinite backwards;animation-delay:var(--delay);}
        .news-scuttle-pair > span:nth-child(2) {animation-name:news-scuttle-kiss-other;}
        .news-scuttle-pair > span:first-child svg {transform:rotate(90deg);}
        .news-scuttle-pair > span:nth-child(2) svg {transform:rotate(-90deg);}
        .news-scuttle-heart {position:absolute;left:10px;top:0;color:#a52e42;opacity:0;animation:news-scuttle-love 76s ease-out infinite backwards;animation-delay:var(--delay);}
        @keyframes news-scuttle-cross {0%{transform:translate(0,0);opacity:0} 5%{opacity:.8} 25%{transform:translate(26vw,-15px)} 50%{transform:translate(52vw,12px)} 75%{transform:translate(78vw,-10px)} 95%{opacity:.8} 100%{transform:translate(calc(100vw + 70px),0);opacity:0}}
        @keyframes news-scuttle-back {0%{transform:translate(0,0);opacity:0} 5%{opacity:.8} 25%{transform:translate(-26vw,15px)} 50%{transform:translate(-52vw,-12px)} 75%{transform:translate(-78vw,10px)} 95%{opacity:.8} 100%{transform:translate(calc(-100vw - 70px),0);opacity:0}}
        @keyframes news-scuttle-legs {from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
        @keyframes news-scuttle-kiss {0%{transform:translateX(calc(-1 * var(--meet-x) - 45px));opacity:1} 22%,25%{transform:translateX(-10px);opacity:1} 45%{transform:translateX(calc(-1 * var(--meet-x) - 45px));opacity:1} 46%,100%{transform:translateX(calc(-1 * var(--meet-x) - 45px));opacity:0}}
        @keyframes news-scuttle-kiss-other {0%{transform:translateX(calc(100vw - var(--meet-x) + 45px));opacity:1} 22%,25%{transform:translateX(10px);opacity:1} 45%{transform:translateX(calc(100vw - var(--meet-x) + 45px));opacity:1} 46%,100%{transform:translateX(calc(100vw - var(--meet-x) + 45px));opacity:0}}
        @keyframes news-scuttle-love {0%,22%{opacity:0;transform:translateY(0) scale(.3)} 23%{opacity:1;transform:translateY(-8px) scale(1)} 26%{opacity:1;transform:translateY(-44px) scale(1.1)} 27%,100%{opacity:0;transform:translateY(-55px) scale(0)}}
        @media(max-width:899px),(orientation:portrait),(prefers-reduced-motion:reduce){.news-scuttle{display:none}}
      `}</style>
      {[{"p":[[-8,58],[12,61],[23,53],[34,62],[108,70]],"a":[90,65,110,95],"d":28,"delay":0},{"p":[[108,38],[88,42],[78,50],[69,43],[-8,30]],"a":[260,245,290,280],"d":30,"delay":12},{"p":[[38,110],[42,87],[37,76],[49,66],[55,-10]],"a":[10,-20,45,5],"d":32,"delay":25},{"p":[[74,-10],[76,20],[68,35],[82,57],[108,67]],"a":[175,210,145,110],"d":29,"delay":38}].map(({p,a,d,delay},i) => (
        <div key={i} className="news-scuttle-run" style={{'--duration':d+'s','--delay':delay+'s','--heading':a[0]+'deg',...Object.fromEntries(p.flatMap(([x,y],j)=>[['--x'+j,x+'vw'],['--y'+j,y+'vh']])),...Object.fromEntries(a.map((v,j)=>['--a'+j,v+'deg']))} as import('react').CSSProperties}>{spider()}</div>
      ))}
      {[{x:46,y:84,d:48}].map(({x,y,d}) => (
        <div key={x} className="news-scuttle-pair" style={{left:x+'%',top:y+'%','--meet-x':x+'vw','--delay':d+'s'} as import('react').CSSProperties}>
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
