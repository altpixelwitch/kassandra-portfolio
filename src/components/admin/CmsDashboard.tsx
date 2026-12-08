import type { Payload } from 'payload'
import LanguageToggle from './LanguageToggle'

/* The dashboard's first page (Emmi, 8 Dec: "too complex… condensed and less
   confusing", and in the website's own look). One tile for each part of the
   website, in the order a visitor meets them; a tile opens that part, and
   the small "+ Add" makes a new one straight away. Everything Kass never
   needs is folded into Emmi's corner at the bottom. */

type Words = { en: string; ru: string }
type Lang = 'en' | 'ru'
type CountKey = 'works' | 'writings' | 'spokenWord' | 'awards' | 'news' | 'newMessages'

type Tile = {
  href: string
  add?: string
  label: Words
  description: Words
  symbol: string
  count?: { key: CountKey; one: Words; many: Words }
}

const tiles: Tile[] = [
  {
    label: { en: 'Home page', ru: 'Главная' },
    description: { en: 'The film behind your name, and the music.', ru: 'Видео за вашим именем и музыка.' },
    href: '/admin/globals/homepage',
    symbol: 'home',
  },
  {
    label: { en: 'Films', ru: 'Фильмы' },
    description: { en: 'Pictures, trailers and credits.', ru: 'Картинки, трейлеры и титры.' },
    href: '/admin/collections/works',
    add: '/admin/collections/works/create',
    symbol: 'film',
    count: { key: 'works', one: { en: 'film', ru: 'фильм' }, many: { en: 'films', ru: 'фильмов' } },
  },
  {
    label: { en: 'Poetry & Writing', ru: 'Стихи и тексты' },
    description: { en: 'Poems, stories and essays.', ru: 'Стихи, рассказы и эссе.' },
    href: '/admin/collections/writings',
    add: '/admin/collections/writings/create',
    symbol: 'writing',
    count: { key: 'writings', one: { en: 'piece', ru: 'текст' }, many: { en: 'pieces', ru: 'текстов' } },
  },
  {
    label: { en: 'Spoken word', ru: 'Стихи на видео' },
    description: { en: 'Upload your spoken word videos.', ru: 'Загрузите видео, где вы читаете стихи.' },
    href: '/admin/collections/spoken-word',
    add: '/admin/collections/spoken-word/create',
    symbol: 'spoken',
    count: { key: 'spokenWord', one: { en: 'video', ru: 'видео' }, many: { en: 'videos', ru: 'видео' } },
  },
  {
    label: { en: 'Festivals & Awards', ru: 'Фестивали и награды' },
    description: { en: 'Festivals, prizes and selections.', ru: 'Фестивали, призы и отборы.' },
    href: '/admin/collections/awards',
    add: '/admin/collections/awards/create',
    symbol: 'award',
    count: { key: 'awards', one: { en: 'award', ru: 'награда' }, many: { en: 'awards', ru: 'наград' } },
  },
  {
    label: { en: 'News', ru: 'Новости' },
    description: { en: 'Tell people what you are doing.', ru: 'Расскажите, чем вы заняты.' },
    href: '/admin/collections/news',
    add: '/admin/collections/news/create',
    symbol: 'news',
    count: { key: 'news', one: { en: 'post', ru: 'новость' }, many: { en: 'posts', ru: 'новостей' } },
  },
  {
    label: { en: 'About me', ru: 'Обо мне' },
    description: { en: 'Your photo, your words and your questions.', ru: 'Ваше фото, текст и вопросы.' },
    href: '/admin/globals/biography',
    symbol: 'profile',
  },
  {
    label: { en: 'Contact', ru: 'Контакты' },
    description: { en: 'Your email and social links.', ru: 'Почта и соцсети.' },
    href: '/admin/globals/contact-settings',
    symbol: 'contact',
  },
  {
    label: { en: 'Messages', ru: 'Сообщения' },
    description: { en: 'What people sent you from the website.', ru: 'Что вам написали через сайт.' },
    href: '/admin/collections/contact-messages',
    symbol: 'message',
    count: { key: 'newMessages', one: { en: 'new', ru: 'новое' }, many: { en: 'new', ru: 'новых' } },
  },
]

const emmiOnly: { href: string; label: Words }[] = [
  { label: { en: 'Photos & videos', ru: 'Фото и видео' }, href: '/admin/collections/media' },
  { label: { en: 'Private files', ru: 'Личные файлы' }, href: '/admin/collections/private-media' },
  { label: { en: 'Writing PDFs', ru: 'PDF текстов' }, href: '/admin/collections/writing-files' },
  { label: { en: 'Legal pages', ru: 'Юридические страницы' }, href: '/admin/collections/legal-pages' },
  { label: { en: 'Website settings', ru: 'Настройки сайта' }, href: '/admin/globals/website-settings' },
  { label: { en: 'Logins', ru: 'Входы' }, href: '/admin/collections/admins' },
  { label: { en: 'Security', ru: 'Безопасность' }, href: '/admin/security' },
]

const paths: Record<string, React.ReactNode> = {
  home: <path d="m4 11 8-7 8 7v9h-5v-6h-6v6H4v-9Z" />,
  film: <path d="M4 6h16v12H4V6Zm4 0v12m8-12v12M4 10h4m8 0h4M4 14h4m8 0h4" />,
  writing: <path d="M5 19h4L19 9l-4-4L5 15v4Zm9-13 4 4" />,
  spoken: <path d="M7 3h10v18H7V3Zm4 6 4 3-4 3V9Z" />,
  award: <path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm4 9v5m-3 0h6M8 6H5v2a3 3 0 0 0 3 3m8-5h3v2a3 3 0 0 1-3 3" />,
  news: <path d="M5 4h14v16H5V4Zm3 4h8M8 12h8M8 16h5" />,
  profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />,
  contact: <path d="M4 6h16v12H4V6Zm0 1 8 6 8-6" />,
  message: <path d="M5 5h14v10H9l-4 4V5Zm4 4h6m-6 3h4" />,
}

function Icon({ name }: { name: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {paths[name]}
    </svg>
  )
}

/* counts for the tiles; a count that can't be read is simply left off */
async function readCounts(payload?: Payload): Promise<Partial<Record<CountKey, number>>> {
  if (!payload) return {}
  const count = async (collection: string, where?: Record<string, unknown>) => {
    try {
      const result = await payload.count({ collection: collection as 'works', where: where as never })
      return result.totalDocs
    } catch {
      return undefined
    }
  }
  const [works, writings, spokenWord, awards, news, newMessages] = await Promise.all([
    count('works'),
    count('writings'),
    count('spoken-word'),
    count('awards'),
    count('news'),
    count('contact-messages', { status: { equals: 'new' } }),
  ])
  return { works, writings, spokenWord, awards, news, newMessages }
}

export default async function CmsDashboard({
  i18n,
  payload,
}: {
  i18n?: { language?: string }
  payload?: Payload
}) {
  const lang: Lang = i18n?.language === 'ru' ? 'ru' : 'en'
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  const counts = await readCounts(payload)

  return (
    <section className="kass-dashboard">
      <header className="kass-dashboard__welcome">
        <div>
          <p className="kass-dashboard__kicker">{t('Your website', 'Ваш сайт')}</p>
          <h1>{t('Hello Kass', 'Привет, Касс')}</h1>
          <p className="kass-dashboard__lead">
            {t('Choose the part of your website you want to change.', 'Выберите, какую часть сайта изменить.')}
          </p>
        </div>
        <div className="kass-dashboard__tools">
          <a className="kass-dashboard__view" href="/" rel="noopener" target="_blank">
            {t('View website', 'Открыть сайт')}
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M9 5h10v10M19 5 5 19" />
            </svg>
          </a>
          <LanguageToggle />
        </div>
      </header>

      <ul className="kass-dashboard__tiles">
        {tiles.map((tile) => {
          const value = tile.count ? counts[tile.count.key] : undefined
          return (
            <li className="kass-tile" data-part={tile.symbol} key={tile.href}>
              <span className="kass-tile__icon">
                <Icon name={tile.symbol} />
              </span>
              <a className="kass-tile__link" href={tile.href}>
                {tile.label[lang]}
              </a>
              <p className="kass-tile__text">{tile.description[lang]}</p>
              <div className="kass-tile__foot">
                {tile.count && typeof value === 'number' ? (
                  <span
                    className={`kass-tile__count${tile.count.key === 'newMessages' && value > 0 ? ' kass-tile__count--alert' : ''}`}
                  >
                    {value} {value === 1 ? tile.count.one[lang] : tile.count.many[lang]}
                  </span>
                ) : (
                  <span />
                )}
                {tile.add && (
                  <a className="kass-tile__add" href={tile.add}>
                    <span aria-hidden="true">+</span> {t('Add', 'Добавить')}
                    <span className="kass-visually-hidden"> {tile.label[lang]}</span>
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {/* folded away: Kass never needs these */}
      <details className="kass-dashboard__more">
        <summary>{t('Emmi’s corner', 'Уголок Эмми')}</summary>
        <nav className="kass-dashboard__more-links" aria-label={t('Emmi’s corner', 'Уголок Эмми')}>
          {emmiOnly.map((item) => (
            <a href={item.href} key={item.href}>
              {item.label[lang]}
            </a>
          ))}
        </nav>
      </details>
    </section>
  )
}
