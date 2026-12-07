import { useTranslation } from 'react-i18next'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Card, Page, PageHeader } from '../../ui/layout'
import { EmptyState } from '../../ui/states'

/** Placeholder for areas of the menu that are designed but not built yet. */
export function ComingSoonPage({ title, section }: { title: string; section?: string }) {
  const { t } = useTranslation()
  useBreadcrumbs([...(section ? [{ label: t(section) }] : []), { label: t(title) }])
  return (
    <Page>
      <PageHeader title={t(title)} />
      <Card><EmptyState icon="tasks" title={t('common.comingSoon')}>{t('common.comingSoonHint')}</EmptyState></Card>
    </Page>
  )
}

export function NotFoundPage() {
  const { t } = useTranslation()
  useBreadcrumbs([{ label: t('errors.notFoundTitle') }])
  return <Page><EmptyState icon="search" title={t('errors.notFoundTitle')}>{t('errors.notFoundBody')}</EmptyState></Page>
}

export function ForbiddenPage() {
  const { t } = useTranslation()
  useBreadcrumbs([{ label: t('errors.forbidden') }])
  return <Page><EmptyState icon="alert" title={t('errors.forbidden')}>{t('errors.forbiddenHint')}</EmptyState></Page>
}
