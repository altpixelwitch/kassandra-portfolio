import { DefaultTemplate } from '@payloadcms/ui/rsc'
import type { AdminViewServerProps } from 'payload'
import styles from './SecurityOverview.module.css'

/* The dashboard's Security page, in plain words for Kass. Everything here is
   true of this site as built: logins live in this dashboard (Settings →
   Logins), 5 wrong passwords lock the account for 10 minutes, a sign-in lasts
   2 hours (Admins.ts), films/posts keep their last 50 saved versions, and the
   private files need a login. The site can't send emails yet, so "Forgot
   password?" doesn't work and passwords must be kept safe. */
const checks = [
  {
    label: { en: 'Who can get in', ru: 'Кто может войти' },
    status: { en: 'Safe', ru: 'Защищено' },
    tone: 'good',
    detail: { en: 'Only people with a login can open this dashboard. Visitors to the website can never get in here.', ru: 'Открыть эту панель могут только люди с логином. Посетители сайта сюда попасть не могут.' },
  },
  {
    label: { en: 'Your password', ru: 'Ваш пароль' },
    status: { en: 'Keep it secret', ru: 'Держите в секрете' },
    tone: 'attention',
    detail:
      { en: 'Never share it. To change it, click your email at the top left, then Change Password. Write it down somewhere safe: “Forgot password?” can’t email you a new one yet.', ru: 'Никому его не сообщайте. Чтобы сменить, нажмите на свою почту вверху слева, затем «Сменить пароль». Запишите его в надёжном месте: «Забыли пароль?» пока не может прислать новый.' },
  },
  {
    label: { en: 'Wrong passwords', ru: 'Неверный пароль' },
    status: { en: 'Safe', ru: 'Защищено' },
    tone: 'good',
    detail:
      { en: 'If someone types the wrong password 5 times, the login locks for 10 minutes. You are signed out by yourself after 2 hours.', ru: 'Если 5 раз ввести неверный пароль, вход блокируется на 10 минут. Через 2 часа вы выходите автоматически.' },
  },
  {
    label: { en: 'Private files', ru: 'Личные файлы' },
    status: { en: 'Safe', ru: 'Защищено' },
    tone: 'good',
    detail:
      { en: 'Anything in “Private (not shown on the website)” can only be seen by people signed in here. It never appears on the website.', ru: 'Всё в разделе «Private (not shown on the website)» видно только тем, кто вошёл сюда. На сайте это никогда не появляется.' },
  },
  {
    label: { en: 'Going back', ru: 'Вернуть как было' },
    status: { en: 'Safe', ru: 'Защищено' },
    tone: 'good',
    detail:
      { en: 'Every film, post and page remembers its last 50 saves. If something goes wrong, open it and click Versions to bring back an older one.', ru: 'Каждый фильм, новость и страница помнят последние 50 сохранений. Если что-то пошло не так, откройте и нажмите «Версии», чтобы вернуть старую.' },
  },
]

/* follows the dashboard's language menu (English or Russian) */
export default function SecurityOverview(props: AdminViewServerProps) {
  const lang = props.initPageResult?.req?.i18n?.language === 'ru' ? 'ru' : 'en'
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  return (
    <DefaultTemplate
      {...props}
      className={styles.security}
      visibleEntities={props.initPageResult.visibleEntities}
    >
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.kicker}>{t('Security', 'Безопасность')}</p>
          <h1 className={styles.title}>{t('Keeping your website safe', 'Как защищён ваш сайт')}</h1>
          <p className={styles.intro}>
            {t(
              'Green means it’s already looked after. Yellow means it’s up to you.',
              'Зелёное — уже под защитой. Жёлтое — зависит от вас.',
            )}
          </p>
        </header>

        <div className={styles.checks}>
          {checks.map((check) => (
            <article className={styles.check} data-tone={check.tone} key={check.label.en}>
              <div>
                <p className={styles.label}>{check.label[lang]}</p>
                <strong className={styles.status}>{check.status[lang]}</strong>
              </div>
              <p className={styles.detail}>{check.detail[lang]}</p>
            </article>
          ))}
        </div>

        <section className={styles.actions}>
          <h2>{t('Three things to do', 'Три простых правила')}</h2>
          <ol>
            <li>
              {t('Change your password now and then:', 'Иногда меняйте пароль:')}{' '}
              <a href="/admin/account">{t('open your account', 'откройте свой аккаунт')}</a>
              {t(', then Change Password.', ', затем «Сменить пароль».')}
            </li>
            <li>
              {t('Look at', 'Иногда заглядывайте в')}{' '}
              <a href="/admin/collections/admins">{t('Settings → Logins', 'Settings → Logins')}</a>
              {t(
                ' once in a while. If you see an email you don’t know, tell Emmi.',
                '. Если увидите незнакомую почту, скажите Эмми.',
              )}
            </li>
            <li>{t('Never send your password to anyone in a message or email.', 'Никогда не отправляйте пароль в сообщениях или письмах.')}</li>
          </ol>
        </section>
      </div>
    </DefaultTemplate>
  )
}
