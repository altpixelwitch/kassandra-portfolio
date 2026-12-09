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
        .news-spider-walk {position:absolute;left:0;top:0;width:27px;height:27px;animation:news-spider-walk 24s linear 1s both;}
        .news-spider-walk svg {display:block;animation:news-spider-face 24s linear 1s both;}
        .news-spider-walk.right {animation-name:news-spider-walk-right;}
        .news-spider-walk.right svg {animation-name:news-spider-face-right;}
        .news-scuttle-leg {transform-box:view-box;transform-origin:20px 20px;animation:news-scuttle-legs .18s ease-in-out infinite alternate;}
        .news-scuttle-leg.leg-1 {animation-direction:alternate-reverse;}
        .news-spider-heart {position:absolute;left:calc(50% - 6.5px);top:calc(72% - 13px);color:#a52e42;opacity:0;animation:news-spider-heart 24s linear 1s both;}
        @keyframes news-spider-walk {
          0% {transform:translate(-40px,calc(100vh + 40px))}
          12% {transform:translate(12vw,86vh)}
          25% {transform:translate(31vw,79vh)}
          40%,53% {transform:translate(calc(50vw - 24px),72vh)}
          67% {transform:translate(33vw,80vh)}
          82% {transform:translate(14vw,91vh)}
          94%,100% {transform:translate(-40px,calc(100vh + 40px))}
        }
        @keyframes news-spider-walk-right {
          0% {transform:translate(calc(100vw + 40px),calc(100vh + 40px))}
          12% {transform:translate(88vw,87vh)}
          25% {transform:translate(69vw,78vh)}
          40%,53% {transform:translate(calc(50vw - 3px),72vh)}
          67% {transform:translate(68vw,83vh)}
          82% {transform:translate(86vw,90vh)}
          94%,100% {transform:translate(calc(100vw + 40px),calc(100vh + 40px))}
        }
        @keyframes news-spider-face {
          0%,11.9% {transform:rotate(60deg)}
          12%,24.9% {transform:rotate(76deg)}
          25%,39.9% {transform:rotate(76deg)}
          40%,51% {transform:rotate(90deg)}
          53%,66.9% {transform:rotate(245deg)}
          67%,81.9% {transform:rotate(247deg)}
          82%,100% {transform:rotate(245deg)}
        }
        @keyframes news-spider-face-right {
          0%,11.9% {transform:rotate(-60deg)}
          12%,24.9% {transform:rotate(-76deg)}
          25%,39.9% {transform:rotate(-76deg)}
          40%,51% {transform:rotate(-90deg)}
          53%,66.9% {transform:rotate(-245deg)}
          67%,81.9% {transform:rotate(-250deg)}
          82%,100% {transform:rotate(-245deg)}
        }
        @keyframes news-scuttle-legs {from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
        @keyframes news-spider-heart {
          0%,41%{opacity:0;transform:translateY(0) scale(.3)}
          43%{opacity:1;transform:translateY(-8px) scale(1)}
          51%{opacity:1;transform:translateY(-40px) scale(1.1)}
          53%{opacity:0;transform:translateY(-48px) scale(1.4)}
          54%,100%{opacity:0;transform:translateY(-50px) scale(0)}
        }
        @media(max-width:899px),(orientation:portrait),(prefers-reduced-motion:reduce){.news-scuttle{display:none}}
      `}</style>
      <div className="news-spider-walk">{spider()}</div>
      <div className="news-spider-walk right">{spider()}</div>
      <svg className="news-spider-heart" width="13" height="13" viewBox="0 0 20 20"><path fill="currentColor" d="M10 17.5C8.3 15.7 2.4 11.7 2.4 7.6C2.4 3 7.8 2 10 6C12.2 2 17.6 3 17.6 7.6C17.6 11.7 11.7 15.7 10 17.5Z"/></svg>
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
