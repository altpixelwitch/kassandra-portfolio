'use client'

import { useEffect } from 'react'
import { applyLanguage, getLanguage, getSavedLanguage } from '../i18n/pageTranslator'

/* Puts the visitor's chosen language back on every page, including pages
   without a flag button such as the not-found page. */
export default function SiteLanguage() {
  useEffect(() => {
    const saved = getSavedLanguage()
    if (saved === 'en') return
    // wait a frame so the page has finished loading before its words change.
    // Not cancelled on cleanup, and checked again shortly after: on the Poetry
    // page this component was unmounted before its frame came round, so the
    // saved language was never applied (Emma, 9 Dec).
    const apply = () => {
      if (getLanguage() !== saved) void applyLanguage(saved, { save: false })
    }
    window.requestAnimationFrame(apply)
    window.setTimeout(apply, 400)
  }, [])

  return null
}
