import type { MouseEvent } from 'react'

/* Keep HOME and REWIND in the site instead of forcing a full browser reload.
   Next.js handles navigation from other pages; on the homepage we only scroll
   back to its first film scene. */
export function navigateHome(event: MouseEvent<HTMLAnchorElement>) {
  // Preserve normal browser behaviour for modified clicks and new tabs.
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  // On other pages let the Next.js <Link> make a client-side transition.
  if (window.location.pathname !== '/') return

  event.preventDefault()
  window.history.replaceState(window.history.state, '', '/#home')

  // The hamburger releases its scroll lock when it closes. Starting on the
  // next turn gives React time to close it before we begin scrolling.
  window.setTimeout(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }, 60)
}
