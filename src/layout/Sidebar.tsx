import { useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { NAV, type NavItem } from '../app/nav'
import { cn } from '../ui/cn'
import { Icon } from '../ui/icons'
import { FlagStripe } from '../ui/layout'
import logo from '../assets/kenon-logo.png'
import { useOpenTasks } from '../features/tasks/useOpenTasks'

const SECTIONS = ['beneficiaries', 'programmes', 'payments', 'analysis'] as const

const linkClass = (active: boolean, sub = false) =>
  cn(
    'flex items-center gap-2.5 rounded-md px-3 text-ink-nav no-underline hover:bg-hover',
    sub ? 'min-h-8 pl-10 text-[13.5px]' : 'min-h-9 text-sm',
    active && 'bg-primary-soft font-semibold text-primary',
    active && !sub && 'shadow-[inset_3px_0_0_var(--color-primary)]',
  )

export function Sidebar({ open = false }: { open?: boolean }) {
  const taskCount = useOpenTasks(1).count
  const { t } = useTranslation()
  const { can } = useAuth()
  const { pathname } = useLocation()
  const [filter, setFilter] = useState('')

  const visible = useMemo(() => {
    const q = filter.trim().toLocaleLowerCase()
    return NAV.filter((i) => !i.right || can(i.right)).filter(
      (i) => !q || t(i.label).toLocaleLowerCase().includes(q) || i.children?.some((c) => t(c.label).toLocaleLowerCase().includes(q)),
    )
  }, [filter, can, t])

  const link = (i: NavItem) => {
    const inPep = !!i.children && (pathname.startsWith(i.path) || i.children.some((c) => pathname.startsWith(c.path)))
    const open = inPep || (!!i.children && !!filter)
    return (
      <div key={i.key} className="flex flex-col gap-0.5">
        <NavLink to={i.path} end={i.path === '/'} className={({ isActive }) => linkClass(isActive || inPep)}>
          <Icon name={i.icon} className="shrink-0" />
          {t(i.label)}
          {i.key === 'tasks' && taskCount != null && taskCount > 0 && <span className="ml-auto rounded-full bg-warn-soft px-[7px] py-px text-[11px] font-bold text-warn">{taskCount}</span>}
        </NavLink>
        {open && i.children!.map((c) => (
          <NavLink key={c.key} to={c.path} className={({ isActive }) => linkClass(isActive, true)}>{t(c.label)}</NavLink>
        ))}
      </div>
    )
  }

  return (
    <nav className={cn('fixed inset-y-0 left-0 z-50 flex h-screen w-sidebar max-w-[85vw] shrink-0 flex-col overflow-y-auto border-r border-line bg-white transition-transform lg:sticky lg:top-0 lg:z-auto lg:translate-x-0', open ? 'translate-x-0 shadow-2xl' : '-translate-x-full')} aria-label={t('nav.main')}>
      <FlagStripe />
      <div className="bg-brand px-5 pt-4 pb-3.5">
        <img src={logo} alt="KÉ NON — Sistema Nacional de Informação da Proteção Social" className="h-auto w-[176px]" />
      </div>
      <div className="px-3 pt-3">
        <label className="flex h-9 items-center gap-2 rounded-md border border-line-strong bg-subtle px-2.5 text-[13px] text-muted-2">
          <Icon name="search" size={16} strokeWidth={2} />
          <input className="w-full border-0 bg-transparent outline-none" aria-label={t('nav.filter')} placeholder={t('nav.filter')} value={filter} onChange={(e) => setFilter(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-col gap-0.5 px-3 pt-2.5 pb-4">
        {visible.filter((i) => !i.section && !i.footer).map(link)}
        {SECTIONS.map((s) => {
          const items = visible.filter((i) => i.section === s)
          if (!items.length) return null
          return (
            <div key={s} className="flex flex-col gap-0.5">
              <p className="mx-3 mt-4 mb-1.5 text-[11px] font-bold tracking-[.08em] text-muted-2 uppercase">{t(`nav.section.${s}`)}</p>
              {items.map(link)}
            </div>
          )
        })}
        {!visible.length && <p className="m-3 text-[13px] text-muted-2">{t('nav.noMatch')}</p>}
      </div>
      <div className="mt-auto border-t border-line-soft px-3 py-2">
        {visible.filter((i) => i.footer).map(link)}
        <p className="mx-3 mt-1.5 mb-1 text-[11px] leading-4 text-muted-2">{t('app.ministry')} · v{import.meta.env.VITE_APP_VERSION ?? '0.1.0'}</p>
      </div>
    </nav>
  )
}
