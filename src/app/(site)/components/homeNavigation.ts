import type { MouseEvent } from 'react'

/* Return to the first film without scrolling past the other scenes.
   HOME must leave the menu open until the fade is opaque; otherwise closing
   the drawer exposes the large headings underneath. REWIND uses the same
   transition with no menu to close. */
export function navigateHome(
  event: MouseEvent<HTMLAnchorElement>,
  closeMenu?: () => void,
) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  // On another page Next.js handles the client-side navigation as usual.
  if (window.location.pathname !== '/') return

  event.preventDefault()
  if (document.getElementById('home-return-curtain')) return

  const goToFirstFrame = () => {
    window.history.replaceState(window.history.state, '', '/#home')
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (calm) {
    closeMenu?.()
    window.requestAnimationFrame(goToFirstFrame)
    return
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

  // Nothing behind the hamburger is exposed until the curtain is opaque.
  void curtain.offsetWidth
  curtain.style.opacity = '1'

  window.setTimeout(() => {
    if (closeMenu) {
      // The drawer and its backdrop must finish closing behind the black.
      const backdrop = document.querySelector<HTMLElement>('.drawer-backdrop.is-open')
      const drawer = backdrop?.querySelector<HTMLElement>('.drawer')
      if (backdrop) backdrop.style.transitionDuration = '160ms'
      if (drawer) drawer.style.transitionDuration = '160ms'
      closeMenu()

      window.setTimeout(() => {
        goToFirstFrame()
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            curtain.style.opacity = '0'
            window.setTimeout(() => {
              curtain.remove()
              backdrop?.style.removeProperty('transition-duration')
              drawer?.style.removeProperty('transition-duration')
            }, 250)
          })
        })
      }, 180)
    } else {
      // REWIND has no drawer: keep its existing quick, clean return.
      goToFirstFrame()
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          curtain.style.opacity = '0'
          window.setTimeout(() => curtain.remove(), 250)
        })
      })
    }
  }, 240)
}
