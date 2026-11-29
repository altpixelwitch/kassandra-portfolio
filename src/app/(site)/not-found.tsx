import Link from 'next/link'
import PortfolioHeader from './components/PortfolioHeader'

/* Shown whenever notFound() is called or a page doesn't exist */
export default function NotFound() {
  return (
    <main className="works-page inner-page">
      <PortfolioHeader />
      <section className="works-page__intro">
        <p>404</p>
        <h1>Page Not Found</h1>
        <span>The page you&apos;re looking for doesn&apos;t exist or has been moved.</span>
      </section>
      <div className="button-row not-found__actions">
        <Link className="btn btn--ghost" href="/#home">
          Back to the homepage
        </Link>
        <Link className="btn btn--ghost" href="/films">
          See the films
        </Link>
      </div>
    </main>
  )
}
