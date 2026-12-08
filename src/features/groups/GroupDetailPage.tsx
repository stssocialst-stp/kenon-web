import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDateTime } from '../../ui/format'
import { BackLink, Card, Page } from '../../ui/layout'
import { DetailHeader } from '../common/DetailParts'
import { MembersTable } from './MembersTable'
import { pfvBadge, readGroup } from './mapping'
import { GroupDetailQuery } from './queries'
import { toUuid } from '../common/relayId'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/AuthContext'
import { runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { GroupDialog } from './GroupForms'
import { DeleteGroupMutation } from './queries'

export function GroupDetailPage() {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const q = useQuery({ queryKey: ['group', id], queryFn: () => gqlRequest(GroupDetailQuery, { id }) })
  const g = q.data?.group?.edges[0]?.node
  const { can } = useAuth()
  const canEdit = can('groupUpdate')
  const nav = useNavigate()
  const qc = useQueryClient()
  const [dialog, setDialog] = useState<'edit' | 'add' | 'delete' | null>(null)
  const del = useMutation({
    mutationFn: () => runAsyncMutation(DeleteGroupMutation, { ids: [id] }, t('groups.form.deleteLabel', { code: g?.code })),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['groups'] }); toast(t('groups.form.deleted', { code: g?.code }), 'ok'); void nav('/groups') },
    onError: (e) => { toast((e as Error).message, 'error'); setDialog(null) },
  })
  useBreadcrumbs([{ label: t('nav.section.beneficiaries') }, { label: t('nav.groups'), to: '/groups' }, { label: g?.code ?? '…' }])

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!g) return <Page><EmptyState icon="people" title={t('groups.notFound')}><Link to="/groups">{t('groups.backToList')}</Link></EmptyState></Page>

  const x = readGroup(g.jsonExt, g.head?.jsonExt)
  const headName = g.head ? `${g.head.firstName} ${g.head.lastName}` : null
  return (
    <>
      <DetailHeader>
        <BackLink to="/groups">{t('nav.groups')}</BackLink>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div>
          <h1 className="text-[26px] leading-[34px] font-bold">{t('groups.titleWithCode')} <span className="font-mono text-2xl text-primary">{g.code}</span></h1>
          <p className="mt-1 text-sm text-muted">{[headName && `${t('groups.head')}: ${headName}`, g.location?.name].filter(Boolean).join(' · ')}</p>
          <div className="mt-1.5 flex gap-1.5">
            {!g.head && <span className="badge badge-danger">{t('groups.noHead')}</span>}
            {x.pfvStatus && <span className={`badge ${pfvBadge(x.pfvStatus)}`}>PFV: {x.pfvStatus}</span>}
            {x.pmtScore != null && <span className="badge badge-neutral">PMT {x.pmtScore.toLocaleString(i18n.language)}</span>}
          </div>
        </div>
        {canEdit && <div className="flex gap-2">
          <button type="button" className="btn" onClick={() => setDialog('edit')}>{t('pep.forms.edit')}</button>
          {can('groupDelete') && <button type="button" className="btn btn-danger" onClick={() => setDialog('delete')}>{t('groups.form.delete')}</button>}
        </div>}
        </div>
      </DetailHeader>
      {dialog === 'edit' && <GroupDialog group={{ uuid: g.uuid ?? id, code: g.code, location: g.location }} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <ConfirmDialog danger title={t('groups.form.deleteTitle', { code: g.code })} message={t('groups.form.deleteMsg')} confirmLabel={t('groups.form.delete')} busy={del.isPending} onConfirm={() => del.mutate()} onCancel={() => setDialog(null)} />}
      <Page>
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between px-[18px] py-3.5">
            <h2 className="text-base font-bold">{t('groups.composition')}</h2>
            {canEdit && <button type="button" className="btn btn-sm btn-primary" onClick={() => setDialog('add')}>{t('groups.members.add')}</button>}
          </div>
          <MembersTable groupId={g.uuid ?? g.id} editable={canEdit} adding={dialog === 'add'} onAddClose={() => setDialog(null)} />
        </section>
        <Card title={t('individuals.record')} className="max-w-[560px]">
          <dl className="kv">
            <dt>{t('fields.created')}</dt><dd>{formatDateTime(g.dateCreated, i18n.language)}</dd>
            <dt>{t('fields.updated')}</dt><dd>{formatDateTime(g.dateUpdated, i18n.language)}</dd>
          </dl>
        </Card>
      </Page>
    </>
  )
}
