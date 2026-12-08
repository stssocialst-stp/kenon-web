import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Icon } from '../../ui/icons'
import { Page, PageHeader } from '../../ui/layout'
import { ImportDialog, UploadHistory } from './ImportParts'

/** History of individual/household imports, with a button to start a new one. */
export function ImportsPage() {
  const { t } = useTranslation()
  const { can } = useAuth()
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(params.get('new') === '1' && can('individualCreate'))
  const close = () => { setOpen(false); if (params.has('new')) setParams({}, { replace: true }) }
  useBreadcrumbs([{ label: t('nav.individuals'), to: '/individuals' }, { label: t('imports.pageTitle') }])
  return (
    <Page>
      <PageHeader title={t('imports.pageTitle')} subtitle={<>{t('imports.pageSubtitle')} <Link to="/tasks">{t('imports.toTasks')}</Link></>}
        actions={can('individualCreate') && <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}><Icon name="upload" />{t('imports.new')}</button>} />
      <UploadHistory kind="individual" />
      {open && <ImportDialog kind="individual" onClose={close} />}
    </Page>
  )
}

/** "Importar" link for list headers: goes to the import page (new import + history). */
export function ImportButton() {
  const { t } = useTranslation()
  const { can } = useAuth()
  if (!can('individualCreate')) return null
  return <Link to="/imports?new=1" className="btn"><Icon name="upload" />{t('imports.short')}</Link>
}
