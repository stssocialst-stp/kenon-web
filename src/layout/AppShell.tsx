import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { GlobalSearch } from './GlobalSearch'
import { JournalDrawer } from './JournalDrawer'
import { BreadcrumbProvider } from './breadcrumbs'

export function AppShell() {
  const { t } = useTranslation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setMenuOpen(false), [pathname])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <BreadcrumbProvider>
      <div className="flex min-h-screen bg-canvas">
        <a className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:rounded-md focus:bg-white focus:px-3 focus:py-2" href="#main">{t('nav.skip')}</a>
        {menuOpen && <div className="fixed inset-0 z-40 bg-ink/45 lg:hidden" onClick={() => setMenuOpen(false)} />}
        <Sidebar open={menuOpen} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenu={() => setMenuOpen((o) => !o)} onSearch={() => setSearchOpen(true)} onJournal={() => setJournalOpen((o) => !o)} />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            <Outlet />
          </main>
        </div>
      </div>
      {searchOpen && <GlobalSearch onClose={closeSearch} />}
      {journalOpen && <JournalDrawer onClose={() => setJournalOpen(false)} />}
    </BreadcrumbProvider>
  )
}
