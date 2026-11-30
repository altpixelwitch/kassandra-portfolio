import type { MouseEvent } from 'react'

/* A real page navigation is needed for the homepage's sticky, scroll-driven
   scenes. An in-page #home jump or a Next.js same-route Link can leave the
   visitor on the previous scene rather than returning to the first film. */
export const HOME_RETURN_FLAG = 'kss-return-home'

export function navigateHome(event: MouseEvent<HTMLAnchorElement>) {
  // Preserve browser behaviour for opening links in a new tab/window.
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  event.preventDefault()
  window.sessionStorage.setItem(HOME_RETURN_FLAG, '1')
  window.history.scrollRestoration = 'manual'

  if (window.location.pathname === '/') {
    // Clicking HOME or REWIND while already on / must also restart the
    // scroll scenes; changing the hash alone doesn't reset them.
    window.history.replaceState(window.history.state, '', '/#home')
    window.location.reload()
  } else {
    window.location.assign('/#home')
  }
}
