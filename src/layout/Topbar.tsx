import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { useJournal } from '../api/journal'
import { LANGUAGES, setLanguage } from '../i18n'
import { Icon } from '../ui/icons'
import { useCrumbs } from './breadcrumbs'

export function Topbar({ onMenu, onSearch, onJournal }: { onMenu(): void; onSearch(): void; onJournal(): void }) {
  const { t, i18n } = useTranslation()
  const crumbs = useCrumbs()
  const pending = useJournal().filter((e) => e.status === 'pending').length
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)

  return (
    <header className="sticky top-0 z-20 flex h-topbar items-center gap-1.5 border-b border-line bg-white px-3 sm:gap-4 sm:px-6">
      <button type="button" className="icon-btn lg:hidden" aria-label={t('nav.menu')} onClick={onMenu}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      <nav aria-label={t('nav.breadcrumbs')} className="min-w-0 flex-1 truncate text-[13px] text-muted-2">
        <Link to="/" className="text-muted-2 no-underline hover:underline">{t('nav.home')}</Link>
        {crumbs.map((c, i) => (
          <span key={i}>
            {' / '}
            {c.to && i < crumbs.length - 1 ? (
              <Link to={c.to} className="text-muted-2 no-underline hover:underline">{c.label}</Link>
            ) : (
              <span aria-current={i === crumbs.length - 1 ? 'page' : undefined} className={i === crumbs.length - 1 ? 'font-medium text-ink' : undefined}>{c.label}</span>
            )}
          </span>
        ))}
      </nav>
      <button onClick={onSearch} aria-label={t('search.title')} className="flex h-10 w-11 cursor-text items-center gap-2 rounded-md border border-line-strong bg-subtle px-3 text-sm text-muted-2 xl:w-80">
        <Icon name="search" size={16} strokeWidth={2} className="shrink-0" />
        <span className="hidden min-w-0 flex-1 truncate text-left xl:inline">{t('search.placeholder')}</span>
        <kbd className="hidden rounded border border-line-strong bg-white px-1.5 py-0.5 text-[11px] font-semibold xl:inline">{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <button className="icon-btn relative" aria-label={t('journal.title')} onClick={onJournal}>
        <Icon name="clock" size={20} />
        {pending > 0 && <span className="absolute top-2 right-2 size-2 rounded-full border border-white bg-flag-yellow" aria-label={t('journal.pending', { count: pending })} />}
      </button>
      <a className="icon-btn max-sm:hidden" aria-label={t('nav.help')} href="#help"><Icon name="help" size={20} /></a>
      <LanguageMenu current={i18n.language} />
      <UserMenu />
    </header>
  )
}

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

function MenuList({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div role="menu" className={`absolute top-[calc(100%+6px)] right-0 z-30 flex min-w-40 flex-col rounded-lg border border-line bg-white p-1 shadow-xl ${className}`}>{children}</div>
}
const itemClass = 'flex h-[38px] cursor-pointer items-center gap-2.5 rounded-md border-0 bg-transparent px-2.5 text-left text-sm text-ink no-underline hover:bg-hover'

function LanguageMenu({ current }: { current: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useOutsideClose(open, () => setOpen(false))
  return (
    <div className="relative" ref={ref}>
      <button className="btn btn-sm h-10" aria-haspopup="menu" aria-expanded={open} aria-label={t('common.language')} onClick={() => setOpen((o) => !o)}>
        {current.slice(0, 2).toUpperCase()}
      </button>
      {open && (
        <MenuList>
          {LANGUAGES.map((l) => (
            <button key={l.code} role="menuitemradio" aria-checked={current === l.code} className={itemClass} onClick={() => { setLanguage(l.code); setOpen(false) }}>
              {l.label}
              {current === l.code && <Icon name="check" size={16} className="ml-auto" />}
            </button>
          ))}
        </MenuList>
      )}
    </div>
  )
}

function UserMenu() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useOutsideClose(open, () => setOpen(false))
  if (!user) return null
  return (
    <div className="relative" ref={ref}>
      <button className="flex h-10 cursor-pointer items-center gap-2.5 rounded-md border-0 bg-transparent px-1 text-ink hover:bg-hover" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">{user.initials}</span>
        <span className="hidden text-left text-[13px] leading-4 lg:block">
          <b className="block">{user.displayName}</b>
          <span className="text-muted-2">{user.roles[0] ?? user.username}</span>
        </span>
      </button>
      {open && (
        <MenuList className="min-w-56">
          <Link role="menuitem" className={itemClass} to="/profile" onClick={() => setOpen(false)}><Icon name="person" size={16} />{t('user.profile')}</Link>
          <Link role="menuitem" className={itemClass} to="/profile/password" onClick={() => setOpen(false)}><Icon name="settings" size={16} />{t('user.changePassword')}</Link>
          <a role="menuitem" className={itemClass} href="#help"><Icon name="help" size={16} />{t('nav.help')}</a>
          <hr className="my-1 border-0 border-t border-line-soft" />
          <button role="menuitem" className={itemClass} onClick={async () => { await logout(); navigate('/login') }}>
            <Icon name="logout" size={16} />{t('user.logout')}
          </button>
        </MenuList>
      )}
    </div>
  )
}
