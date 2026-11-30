import type { MouseEvent } from 'react'

/* HOME and REWIND never scroll past the other homepage scenes.
   Inner-page links keep Next.js client-side navigation. */
export function navigateHome(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  // On other pages, let Next.js navigate directly to the homepage.
  if (window.location.pathname !== '/') return

  event.preventDefault()
  if (document.getElementById('home-return-curtain')) return

  const goToFirstFrame = () => {
    window.history.replaceState(window.history.state, '', '/#home')
    // Instant means the visitor never sees the headings of every intervening
    // section sliding by. The curtain covers the one-time position change.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    goToFirstFrame()
    return
  }

  // HOME closes the navigation drawer too. Shorten only this close so
  // it is completely gone when the new first frame appears.
  const drawer = document.querySelector<HTMLElement>('.drawer-backdrop.is-open .drawer')
  if (drawer) {
    drawer.style.transitionDuration = '180ms'
    window.setTimeout(() => drawer.style.removeProperty('transition-duration'), 300)
  }

  const curtain = document.createElement('div')
  curtain.id = 'home-return-curtain'
  curtain.setAttribute('aria-hidden', 'true')
  Object.assign(curtain.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483647',
    pointerEvents: 'none',
    backgroundColor: '#050606',
    opacity: '0',
    transition: 'opacity 220ms ease-in-out',
  })
  document.body.appendChild(curtain)

  // Fade to dark over the present scene, jump directly to the film,
  // then lift the dark. No reload and no scroll through the website.
  void curtain.offsetWidth
  curtain.style.opacity = '1'
  window.setTimeout(() => {
    goToFirstFrame()
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        curtain.style.opacity = '0'
        window.setTimeout(() => curtain.remove(), 250)
      })
    })
  }, 240)
}
