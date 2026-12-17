import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { container } from '../ui/classes'

export function Layout() {
  const mainRef = useRef<HTMLElement>(null)
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [location.pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="sr-only z-50 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-paper focus:p-3">
        Aller au contenu
      </a>
      <Header />
      <main id="main-content" ref={mainRef} tabIndex={-1} className={`${container} flex-1 pt-6 pb-14 outline-none sm:pt-8`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
