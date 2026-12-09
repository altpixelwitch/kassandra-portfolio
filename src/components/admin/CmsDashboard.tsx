import type { Payload } from 'payload'
import LanguageToggle from './LanguageToggle'

/* The dashboard's first page (Emmi, 8 Dec: "too complex… condensed and less
   confusing", and in the website's own look). One tile for each part of the
   website, in the order a visitor meets them; a tile opens that part, and
   the small "+ Add" makes a new one straight away. The parts needed less
   often follow under "Behind the scenes", as tiles too (Emma, 9 Dec). */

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
    label: { en: 'Poetry', ru: 'Поэзия' },
    description: { en: 'A video, a title and a synopsis.', ru: 'Видео, название и описание.' },
    href: '/admin/collections/spoken-word',
    add: '/admin/collections/spoken-word/create',
    symbol: 'spoken',
    count: { key: 'spokenWord', one: { en: 'poem', ru: 'стихотворение' }, many: { en: 'poems', ru: 'стихотворений' } },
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

/* the rest of the website's parts, as tiles too, each said as simply as
   possible (Emma, 9 Dec: no more Emmi's corner, "five year old explanations") */
const backstage: Tile[] = [
  {
    label: { en: 'Photos & videos', ru: 'Фото и видео' },
    description: {
      en: 'Every picture and video you have put on the website, all in one box.',
      ru: 'Все фото и видео, которые вы добавили на сайт, в одной коробке.',
    },
    href: '/admin/collections/media',
    symbol: 'media',
  },
  {
    label: { en: 'Private files', ru: 'Личные файлы' },
    description: {
      en: 'Files only you can see. Nobody visiting the website can open them.',
      ru: 'Файлы, которые видите только вы. Посетители сайта их не увидят.',
    },
    href: '/admin/collections/private-media',
    symbol: 'lock',
  },
  {
    label: { en: 'Written poems & writing', ru: 'Тексты и стихи' },
    description: {
      en: 'Poems and writing people read as words on a page, not watch.',
      ru: 'Стихи и тексты, которые читают, а не смотрят.',
    },
    href: '/admin/collections/writings',
    add: '/admin/collections/writings/create',
    symbol: 'writing',
    count: { key: 'writings', one: { en: 'piece', ru: 'текст' }, many: { en: 'pieces', ru: 'текстов' } },
  },
  {
    label: { en: 'Writing PDFs', ru: 'PDF текстов' },
    description: {
      en: 'Your writing as files people can open or download, like a little book.',
      ru: 'Ваши тексты в виде файлов, которые можно открыть или скачать, как маленькую книгу.',
    },
    href: '/admin/collections/writing-files',
    symbol: 'pdf',
  },
  {
    label: { en: 'Legal pages', ru: 'Юридические страницы' },
    description: {
      en: 'The small print at the bottom: privacy, cookies and the rules.',
      ru: 'Мелкий шрифт внизу сайта: конфиденциальность, cookie и правила.',
    },
    href: '/admin/collections/legal-pages',
    symbol: 'legal',
  },
  {
    label: { en: 'Website settings', ru: 'Настройки сайта' },
    description: {
      en: 'The website’s name and how it shows up on Google and when shared.',
      ru: 'Название сайта и как он выглядит в Google и при отправке ссылки.',
    },
    href: '/admin/globals/website-settings',
    symbol: 'settings',
  },
  {
    label: { en: 'Logins', ru: 'Входы' },
    description: {
      en: 'The people who can get into this dashboard, and their passwords.',
      ru: 'Кто может входить в эту панель, и их пароли.',
    },
    href: '/admin/collections/admins',
    symbol: 'people',
  },
  {
    label: { en: 'Security', ru: 'Безопасность' },
    description: {
      en: 'Extra locks to keep the dashboard safe, like a second code when you log in.',
      ru: 'Дополнительные замки для защиты панели, например второй код при входе.',
    },
    href: '/admin/security',
    symbol: 'shield',
  },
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
  media: <path d="M4 5h16v14H4V5Zm0 10 4-4 4 4 3-3 5 5M15 9h.01" />,
  lock: <path d="M6 11h12v9H6v-9Zm3 0V8a3 3 0 0 1 6 0v3" />,
  pdf: <path d="M7 3h7l4 4v14H7V3Zm7 0v4h4M10 12h5m-5 3h5m-5 3h3" />,
  legal: <path d="M12 4v16M6 20h12M5 8h14M7 8l-3 6a3 3 0 0 0 6 0L7 8Zm10 0-3 6a3 3 0 0 0 6 0l-3-6Z" />,
  settings: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm0-6v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" />,
  people: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 8a6 6 0 0 1 12 0m1-8a3 3 0 1 0 0-6m2 14a6 6 0 0 0-3-5.2" />,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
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

  const renderTile = (tile: Tile) => {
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
  }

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

      <ul className="kass-dashboard__tiles">{tiles.map(renderTile)}</ul>

      <h2 className="kass-dashboard__section">{t('Behind the scenes', 'За кулисами')}</h2>
      <p className="kass-dashboard__section-lead">
        {t('The parts you will need less often.', 'То, что понадобится реже.')}
      </p>
      <ul className="kass-dashboard__tiles kass-dashboard__tiles--backstage">{backstage.map(renderTile)}</ul>
    </section>
  )
}
