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
    label: 'Who can get in',
    status: 'Safe',
    tone: 'good',
    detail: 'Only people with a login can open this dashboard. Visitors to the website can never get in here.',
  },
  {
    label: 'Your password',
    status: 'Keep it secret',
    tone: 'attention',
    detail:
      'Never share it. To change it, click your email at the top left, then Change Password. Write it down somewhere safe: “Forgot password?” can’t email you a new one yet.',
  },
  {
    label: 'Wrong passwords',
    status: 'Safe',
    tone: 'good',
    detail:
      'If someone types the wrong password 5 times, the login locks for 10 minutes. You are signed out by yourself after 2 hours.',
  },
  {
    label: 'Private files',
    status: 'Safe',
    tone: 'good',
    detail:
      'Anything in “Private (not shown on the website)” can only be seen by people signed in here. It never appears on the website.',
  },
  {
    label: 'Going back',
    status: 'Safe',
    tone: 'good',
    detail:
      'Every film, post and page remembers its last 50 saves. If something goes wrong, open it and click Versions to bring back an older one.',
  },
]

export default function SecurityOverview(props: AdminViewServerProps) {
  return (
    <DefaultTemplate
      {...props}
      className={styles.security}
      visibleEntities={props.initPageResult.visibleEntities}
    >
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.kicker}>Security</p>
          <h1 className={styles.title}>Keeping your website safe</h1>
          <p className={styles.intro}>Green means it’s already looked after. Yellow means it’s up to you.</p>
        </header>

        <div className={styles.checks}>
          {checks.map((check) => (
            <article className={styles.check} data-tone={check.tone} key={check.label}>
              <div>
                <p className={styles.label}>{check.label}</p>
                <strong className={styles.status}>{check.status}</strong>
              </div>
              <p className={styles.detail}>{check.detail}</p>
            </article>
          ))}
        </div>

        <section className={styles.actions}>
          <h2>Three things to do</h2>
          <ol>
            <li>
              Change your password now and then:{' '}
              <a href="/admin/account">open your account</a>, then Change Password.
            </li>
            <li>
              Look at <a href="/admin/collections/admins">Settings → Logins</a> once in a while. If you
              see an email you don’t know, tell Emma.
            </li>
            <li>Never send your password to anyone in a message or email.</li>
          </ol>
        </section>
      </div>
    </DefaultTemplate>
  )
}
