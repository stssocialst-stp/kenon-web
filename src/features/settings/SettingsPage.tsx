import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Page, PageHeader } from '../../ui/layout'
import { SearchField } from '../common/ListParts'

/** Settings entries; `list` marks the ones that already have a screen (see SettingsListPage). */
export const SETTINGS_GROUPS: { key: string; items: { key: string; list?: boolean }[] }[] = [
  { key: 'access', items: [{ key: 'users', list: true }, { key: 'roles', list: true }, { key: 'taskGroups', list: true }] },
  { key: 'territory', items: [{ key: 'locations', list: true }, { key: 'districtCoordinations', list: true }] },
  { key: 'pep', items: [{ key: 'pepModules', list: true }, { key: 'referralTypes', list: true }] },
  { key: 'education', items: [{ key: 'schools', list: true }, { key: 'grades', list: true }, { key: 'subjects', list: true }] },
  { key: 'grievances', items: [{ key: 'ticketCategories', list: true }, { key: 'ticketAttachmentTypes', list: true }, { key: 'ticketChannels', list: true }, { key: 'ticketFlags', list: true }, { key: 'ticketInvolvedParties', list: true }, { key: 'ticketPriorities', list: true }] },
  { key: 'payments', items: [{ key: 'paymentPlans', list: true }, { key: 'contracts', list: true }, { key: 'paymentPoints', list: true }] },
  { key: 'data', items: [{ key: 'apiImport', list: true }, { key: 'opensearch', list: true }] },
]

export function SettingsPage() {
  const { t } = useTranslation()
  useBreadcrumbs([{ label: t('nav.settings') }])
  const [q, setQ] = useState('')
  const needle = q.trim().toLocaleLowerCase()
  const groups = SETTINGS_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => !needle || t(`settings.item.${i.key}`).toLocaleLowerCase().includes(needle)),
  })).filter((g) => g.items.length > 0)

  return (
    <Page>
      <PageHeader title={t('nav.settings')} subtitle={t('settings.subtitle')} />
      <div className="mt-5 max-w-md"><SearchField value={q} onChange={setQ} placeholder={t('settings.searchPlaceholder')} /></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((g) => (
          <section key={g.key} className="card p-5">
            <h2 className="text-base font-bold">{t(`settings.group.${g.key}.title`)}</h2>
            <p className="mt-1 text-[13px] text-muted">{t(`settings.group.${g.key}.text`)}</p>
            <ul className="mt-3 divide-y divide-line-soft">
              {g.items.map((i) => (
                <li key={i.key} className="flex items-center justify-between py-2 text-sm">
                  {i.list
                    ? <Link to={`/settings/${i.key}`} className="font-medium">{t(`settings.item.${i.key}`)}</Link>
                    : <span className="text-ink-2">{t(`settings.item.${i.key}`)}</span>}
                  {!i.list && <span className="badge badge-neutral">{t('common.comingSoon')}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {groups.length === 0 && <p className="text-sm text-muted">{t('common.noResults')}</p>}
      </div>
      <p className="mt-6 text-[13px] text-muted">{t('settings.disabledModules')}</p>
    </Page>
  )
}
