/* The dashboard's first page, made as simple as possible for Kass (Emma:
   "five year old friendly"): big buttons that go straight to a new, empty
   form, then the things she already has, then three steps, then the rarely
   needed bits at the bottom. */
type Card = { description: string; href: string; label: string; symbol: string }

const addNew: Card[] = [
  { label: 'Add a film', description: 'A new film, with its picture, trailer and credits.', href: '/admin/collections/works/create', symbol: 'film' },
  { label: 'Add news', description: 'Tell people what you are doing.', href: '/admin/collections/news/create', symbol: 'news' },
  { label: 'Add an award', description: 'A festival, a prize or a selection.', href: '/admin/collections/awards/create', symbol: 'award' },
  { label: 'Add a poem or writing', description: 'A poem, a story or an essay.', href: '/admin/collections/writings/create', symbol: 'writing' },
]

const change: Card[] = [
  { label: 'My films', description: 'See or change your films.', href: '/admin/collections/works', symbol: 'film' },
  { label: 'My news', description: 'See or change your news.', href: '/admin/collections/news', symbol: 'news' },
  { label: 'My awards', description: 'See or change your awards.', href: '/admin/collections/awards', symbol: 'award' },
  { label: 'My writing', description: 'See or change your poems and writing.', href: '/admin/collections/writings', symbol: 'writing' },
  { label: 'About me', description: 'Your words and your photo.', href: '/admin/globals/biography', symbol: 'profile' },
  { label: 'Contact', description: 'How people can reach you.', href: '/admin/globals/contact-settings', symbol: 'contact' },
  { label: 'My messages', description: 'What people sent you from the website.', href: '/admin/collections/contact-messages', symbol: 'contact' },
]

const other: Card[] = [
  { label: 'Home page', description: 'Extra home page choices.', href: '/admin/globals/homepage', symbol: 'home' },
  { label: 'Photos & videos', description: 'Everything you have uploaded.', href: '/admin/collections/media', symbol: 'media' },
  { label: 'Security', description: 'Keep it safe. Change your password.', href: '/admin/security', symbol: 'security' },
  { label: 'Website settings', description: 'Ask Emma before changing.', href: '/admin/globals/website-settings', symbol: 'settings' },
  { label: 'Private files', description: 'Never shown on the website.', href: '/admin/collections/private-media', symbol: 'media' },
  { label: 'Writing PDFs', description: 'PDFs attached to writing.', href: '/admin/collections/writing-files', symbol: 'writing' },
  { label: 'Logins', description: 'Who can sign in here.', href: '/admin/collections/admins', symbol: 'profile' },
  { label: 'Legal pages', description: 'Privacy, cookies and terms.', href: '/admin/collections/legal-pages', symbol: 'settings' },
]

function DashboardIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    award: (
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm4 9v5m-3 0h6M8 6H5v2a3 3 0 0 0 3 3m8-5h3v2a3 3 0 0 1-3 3" />
    ),
    contact: <path d="M4 6h16v12H4V6Zm0 1 8 6 8-6" />,
    film: <path d="M4 6h16v12H4V6Zm4 0v12m8-12v12M4 10h4m8 0h4M4 14h4m8 0h4" />,
    home: <path d="m4 11 8-7 8 7v9h-6v-6h-4v6H4v-9Z" />,
    media: <path d="M4 5h16v14H4V5Zm2 11 4-4 3 3 2-2 3 3M8 9h.01" />,
    news: <path d="M5 4h14v16H5V4Zm3 4h8M8 12h8M8 16h5" />,
    profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />,
    writing: <path d="M5 19h4L19 9l-4-4L5 15v4Zm9-13 4 4M5 21h14" />,
    security: <path d="M12 3 5 6v5c0 4.5 2.8 8.3 7 10 4.2-1.7 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-5" />,
    settings: (
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" />
    ),
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {paths[name]}
    </svg>
  )
}

function Cards({ cards, big = false }: { cards: Card[]; big?: boolean }) {
  return (
    <div className={big ? 'kass-dashboard__grid kass-dashboard__grid--big' : 'kass-dashboard__grid'}>
      {cards.map((card) => (
        <a
          className={big ? 'kass-dashboard__card kass-dashboard__card--big' : 'kass-dashboard__card'}
          href={card.href}
          key={card.href}
        >
          <span className="kass-dashboard__icon">
            <DashboardIcon name={card.symbol} />
          </span>
          <span>
            <strong>{card.label}</strong>
            <small>{card.description}</small>
          </span>
        </a>
      ))}
    </div>
  )
}

export default function CmsDashboard() {
  return (
    <section className="kass-dashboard">
      <header className="kass-dashboard__welcome">
        <h1>Hello Kass</h1>
        <span>What would you like to do?</span>
      </header>

      <h2 className="kass-dashboard__heading">Add something new</h2>
      <Cards cards={addNew} big />

      <ol className="kass-dashboard__steps">
        <li>
          <b>1</b> Click a big coloured button above.
        </li>
        <li>
          <b>2</b> Fill in the boxes. Each box has an example under it. Leave empty what you don’t have.
        </li>
        <li>
          <b>3</b> Click the pink <strong>Publish</strong> button at the top right. It is on your website in a minute.
        </li>
      </ol>

      <h2 className="kass-dashboard__heading">Change what you already have</h2>
      <Cards cards={change} />

      {/* folded away: Kass never needs these (Emma's things) */}
      <details className="kass-dashboard__more">
        <summary>Emma’s corner (you don’t need these)</summary>
        <Cards cards={other} />
      </details>
    </section>
  )
}
