/* The dashboard's first page, made as simple as possible for Kass (Emma:
   "five year old friendly"): big buttons that go straight to a new, empty
   form, then the things she already has, then three steps, then the rarely
   needed bits at the bottom. */
type Words = { en: string; ru: string }
type Card = { description: Words; href: string; label: Words; symbol: string }
type Lang = 'en' | 'ru'

const addNew: Card[] = [
  { label: { en: 'Add a film', ru: 'Добавить фильм' }, description: { en: 'A new film, with its picture, trailer and credits.', ru: 'Новый фильм с картинкой, трейлером и титрами.' }, href: '/admin/collections/works/create', symbol: 'film' },
  { label: { en: 'Add news', ru: 'Добавить новость' }, description: { en: 'Tell people what you are doing.', ru: 'Расскажите, чем вы заняты.' }, href: '/admin/collections/news/create', symbol: 'news' },
  { label: { en: 'Add an award', ru: 'Добавить награду' }, description: { en: 'A festival, a prize or a selection.', ru: 'Фестиваль, приз или отбор.' }, href: '/admin/collections/awards/create', symbol: 'award' },
  { label: { en: 'Add a poem or writing', ru: 'Добавить стихи или текст' }, description: { en: 'A poem, a story or an essay.', ru: 'Стихотворение, рассказ или эссе.' }, href: '/admin/collections/writings/create', symbol: 'writing' },
]

const change: Card[] = [
  { label: { en: 'My films', ru: 'Мои фильмы' }, description: { en: 'See or change your films.', ru: 'Посмотреть или изменить фильмы.' }, href: '/admin/collections/works', symbol: 'film' },
  { label: { en: 'My news', ru: 'Мои новости' }, description: { en: 'See or change your news.', ru: 'Посмотреть или изменить новости.' }, href: '/admin/collections/news', symbol: 'news' },
  { label: { en: 'My awards', ru: 'Мои награды' }, description: { en: 'See or change your awards.', ru: 'Посмотреть или изменить награды.' }, href: '/admin/collections/awards', symbol: 'award' },
  { label: { en: 'My writing', ru: 'Мои тексты' }, description: { en: 'See or change your poems and writing.', ru: 'Посмотреть или изменить стихи и тексты.' }, href: '/admin/collections/writings', symbol: 'writing' },
  { label: { en: 'About me', ru: 'Обо мне' }, description: { en: 'Your words and your photo.', ru: 'Ваш текст и ваше фото.' }, href: '/admin/globals/biography', symbol: 'profile' },
  { label: { en: 'Contact', ru: 'Контакты' }, description: { en: 'How people can reach you.', ru: 'Как с вами связаться.' }, href: '/admin/globals/contact-settings', symbol: 'contact' },
  { label: { en: 'My messages', ru: 'Мои сообщения' }, description: { en: 'What people sent you from the website.', ru: 'Что вам написали через сайт.' }, href: '/admin/collections/contact-messages', symbol: 'contact' },
]

const other: Card[] = [
  { label: { en: 'Home page', ru: 'Главная страница' }, description: { en: 'Extra home page choices.', ru: 'Дополнительные настройки главной.' }, href: '/admin/globals/homepage', symbol: 'home' },
  { label: { en: 'Photos & videos', ru: 'Фото и видео' }, description: { en: 'Everything you have uploaded.', ru: 'Всё, что вы загрузили.' }, href: '/admin/collections/media', symbol: 'media' },
  { label: { en: 'Security', ru: 'Безопасность' }, description: { en: 'Keep it safe. Change your password.', ru: 'Защита сайта. Смена пароля.' }, href: '/admin/security', symbol: 'security' },
  { label: { en: 'Website settings', ru: 'Настройки сайта' }, description: { en: 'Ask Emmi before changing.', ru: 'Спросите Эмми, прежде чем менять.' }, href: '/admin/globals/website-settings', symbol: 'settings' },
  { label: { en: 'Private files', ru: 'Личные файлы' }, description: { en: 'Never shown on the website.', ru: 'Никогда не показываются на сайте.' }, href: '/admin/collections/private-media', symbol: 'media' },
  { label: { en: 'Writing PDFs', ru: 'PDF текстов' }, description: { en: 'PDFs attached to writing.', ru: 'PDF, прикреплённые к текстам.' }, href: '/admin/collections/writing-files', symbol: 'writing' },
  { label: { en: 'Logins', ru: 'Входы' }, description: { en: 'Who can sign in here.', ru: 'Кто может сюда входить.' }, href: '/admin/collections/admins', symbol: 'profile' },
  { label: { en: 'Legal pages', ru: 'Юридические страницы' }, description: { en: 'Privacy, cookies and terms.', ru: 'Конфиденциальность, cookies и условия.' }, href: '/admin/collections/legal-pages', symbol: 'settings' },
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

function Cards({ cards, big = false, lang }: { cards: Card[]; big?: boolean; lang: Lang }) {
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
            <strong>{card.label[lang]}</strong>
            <small>{card.description[lang]}</small>
          </span>
        </a>
      ))}
    </div>
  )
}

/* the page follows the dashboard's language menu (English or Russian) */
export default function CmsDashboard({ i18n }: { i18n?: { language?: string } }) {
  const lang: Lang = i18n?.language === 'ru' ? 'ru' : 'en'
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  return (
    <section className="kass-dashboard">
      <header className="kass-dashboard__welcome">
        <h1>{t('Hello Kass', 'Привет, Касс')}</h1>
        <span>{t('What would you like to do?', 'Что вы хотите сделать?')}</span>
      </header>

      <h2 className="kass-dashboard__heading">{t('Add something new', 'Добавить новое')}</h2>
      <Cards cards={addNew} big lang={lang} />

      <ol className="kass-dashboard__steps">
        <li>
          <b>1</b> {t('Pick one of the coloured buttons above.', 'Выберите одну из цветных кнопок выше.')}
        </li>
        <li>
          <b>2</b>{' '}
          {t(
            'Fill in the boxes. Each one has an example under it. Skip what you don’t have.',
            'Заполните поля. Под каждым есть пример. Пропустите то, чего у вас нет.',
          )}
        </li>
        <li>
          <b>3</b> {t('Press', 'Нажмите')} <strong>{t('Publish', 'Опубликовать')}</strong>{' '}
          {t('at the top right. It’s on your website in a minute.', 'вверху справа. Через минуту это будет на сайте.')}
        </li>
      </ol>

      <h2 className="kass-dashboard__heading">{t('Change what you already have', 'Изменить то, что уже есть')}</h2>
      <Cards cards={change} lang={lang} />

      {/* folded away: Kass never needs these (Emmi's things) */}
      <details className="kass-dashboard__more">
        <summary>{t('Emmi’s corner (you don’t need these)', 'Уголок Эмми (вам это не нужно)')}</summary>
        <Cards cards={other} lang={lang} />
      </details>
    </section>
  )
}
