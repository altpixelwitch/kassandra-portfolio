'use client'

import { useTranslation } from '@payloadcms/ui'

/* Two big buttons on the first page that switch the whole dashboard
   between English and Russian straight away (Payload's own language
   switch, the same one as on the account page, which is hard to find). */
export default function LanguageToggle() {
  const { i18n, switchLanguage } = useTranslation()
  const current = i18n.language === 'ru' ? 'ru' : 'en'

  return (
    <div className="kass-dashboard__lang" role="group" aria-label="Language / Язык">
      <button
        type="button"
        aria-pressed={current === 'en'}
        onClick={() => current !== 'en' && switchLanguage?.('en')}
      >
        English
      </button>
      <button
        type="button"
        aria-pressed={current === 'ru'}
        onClick={() => current !== 'ru' && switchLanguage?.('ru')}
      >
        Русский
      </button>
    </div>
  )
}
