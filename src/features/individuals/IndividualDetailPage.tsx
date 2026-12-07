import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { Icon } from '../../ui/icons'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { ageFrom, formatDate, formatDateTime, initials } from '../../ui/format'
import { MembersTable } from '../groups/MembersTable'
import { readIndividual } from './mapping'
import { IndividualDetailQuery, IndividualHistoryQuery } from './queries'
import { BackLink, Card, Columns, Page } from '../../ui/layout'
import { Avatar, DetailHeader, Tabs } from '../common/DetailParts'

import { toUuid } from '../common/relayId'

type Tab = 'summary' | 'household' | 'history'

export function IndividualDetailPage() {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const { can } = useAuth()
  const [tab, setTab] = useState<Tab>('summary')
  const [showNib, setShowNib] = useState(false)
  const lang = i18n.language
  const q = useQuery({ queryKey: ['individual', id], queryFn: () => gqlRequest(IndividualDetailQuery, { id }) })
  const ind = q.data?.individual?.edges[0]?.node
  const v = ind ? readIndividual(ind) : null
  useBreadcrumbs([{ label: t('nav.section.beneficiaries') }, { label: t('nav.individuals'), to: '/individuals' }, { label: v?.fullName ?? '…' }])

  const membership = ind?.groupindividuals.edges.map((e) => e?.node).find(Boolean)
  const history = useQuery({
    queryKey: ['individualHistory', id],
    queryFn: () => gqlRequest(IndividualHistoryQuery, { id, first: 20 }),
    enabled: !!ind,
  })

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!ind || !v) {
    return (
      <Page>
        <EmptyState icon="person" title={t('individuals.notFound')}><Link to="/individuals">{t('individuals.backToList')}</Link></EmptyState>
      </Page>
    )
  }

  const uuid = ind.uuid ?? ind.id
  const age = ageFrom(ind.dob)
  const loc = ind.location
  const chain: { type: string; name: string }[] = []
  for (let l: { type: string; name?: string | null; parent?: unknown } | null | undefined = loc; l; l = l.parent as typeof l) chain.push({ type: l.type, name: l.name ?? '' })
  const byType = (ty: string) => chain.find((c) => c.type === ty)?.name ?? null
  const missing = [!v.idNumber && t('fields.idNumber'), !v.nib && t('fields.nib'), !byType('W') && t('fields.municipality')].filter(Boolean) as string[]
  const nibMasked = v.nib ? `•••• •••• ${v.nib.slice(-4)}` : null
  const histNodes = (history.data?.individualHistory?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const notFilled = <span className="missing">{t('common.notFilled')}</span>

  const household = membership?.group && (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between px-[18px] py-3.5">
        <h2 className="text-base font-bold">{t('individuals.household')} · <span className="font-mono text-[15px] text-primary">{membership.group.code}</span></h2>
        {tab === 'summary' ? (
          <Link to={`/groups/${membership.group.uuid ?? membership.group.id}`} className="text-[13px] font-semibold">{t('individuals.openGroup')}</Link>
        ) : (
          <span className="text-[13px] text-muted">{t('individuals.roleInGroup')}: <b>{membership.role ? t(`role.${membership.role}`) : '—'}</b></span>
        )}
      </div>
      <MembersTable groupId={membership.group.uuid ?? membership.group.id} highlight={uuid} />
    </section>
  )

  return (
    <>
      <DetailHeader
        tabs={
          <Tabs<Tab>
            label={t('individuals.sections')}
            active={tab}
            onChange={setTab}
            tabs={[
              { key: 'summary', label: t('individuals.tab.summary') },
              { key: 'household', label: t('individuals.tab.household') },
              { key: 'history', label: t('individuals.tab.history') },
            ]}
          />
        }
      >
        <BackLink to="/individuals">{t('nav.individuals')}</BackLink>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar text={initials(v.fullName)} />
            <div>
              <h1 className="text-[26px] leading-[34px] font-bold">{v.fullName}</h1>
              <p className="mt-0.5 mb-1.5 text-sm text-muted">
                {[v.nickname && `“${v.nickname}”`, age != null && t('fields.ageYears', { count: age }), v.sex && t(`sex.${v.sex}`), loc?.name ?? v.legacyDistrict].filter(Boolean).join(' · ')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {!v.idNumber && <span className="badge badge-warn">{t('individuals.noIdNumber')}</span>}
                {v.dobEstimated && <span className="badge badge-warn">{t('individuals.estimatedAge')}</span>}
                {membership?.role === 'HEAD' && <span className="badge badge-neutral">{t('role.HEAD')}</span>}
                {v.kinshipToValidate && <span className="badge badge-warn">{t('individuals.kinshipToValidate')}</span>}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {can('ticketCreate') && <Link className="btn" to={`/grievances/new?individual=${uuid}`}>{t('individuals.fileTicket')}</Link>}
            {can('individualUpdate') && <Link className="btn btn-primary" to={`/individuals/${uuid}/edit`}><Icon name="pencil" size={16} />{t('individuals.editData')}</Link>}
          </div>
        </div>
      </DetailHeader>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        <Page>
          {tab === 'summary' && (
            <Columns
              main={
                <>
                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <Card title={t('individuals.personal')}>
                      <dl className="kv">
                        <dt>{t('fields.fullName')}</dt><dd>{v.fullName}</dd>
                        <dt>{t('fields.nickname')}</dt><dd>{v.nickname ?? notFilled}</dd>
                        <dt>{t('fields.dob')}</dt><dd>{formatDate(ind.dob, lang)}{age != null && ` (${t('fields.ageYears', { count: age })})`}</dd>
                        <dt>{t('fields.sex')}</dt><dd>{v.sex ? t(`sex.${v.sex}`) : '—'}</dd>
                        <dt>{t('fields.phone')}</dt><dd>{v.phone ?? notFilled}</dd>
                      </dl>
                    </Card>
                    <Card title={t('individuals.identification')}>
                      <dl className="kv">
                        <dt>{t('fields.idNumber')}</dt><dd>{v.idNumber ?? notFilled}</dd>
                        <dt>{t('fields.nib')}</dt>
                        <dd className="tabular-nums">
                          {v.nib ? (
                            <>
                              {showNib ? v.nib : nibMasked}{' '}
                              <button className="link-btn" onClick={() => setShowNib((x) => !x)}>{showNib ? t('common.hide') : t('common.show')}</button>
                            </>
                          ) : notFilled}
                        </dd>
                      </dl>
                    </Card>
                    <Card title={t('individuals.location')}>
                      <dl className="kv">
                        {(['R', 'D', 'W', 'V'] as const).map((ty) => (
                          <div key={ty} className="contents">
                            <dt>{t(`locationType.${ty}`)}</dt>
                            <dd>{byType(ty) ?? notFilled}</dd>
                          </div>
                        ))}
                      </dl>
                    </Card>
                    <Card title={t('individuals.record')}>
                      <dl className="kv">
                        <dt>{t('fields.created')}</dt><dd>{formatDateTime(ind.dateCreated, lang)}</dd>
                        <dt>{t('fields.updated')}</dt><dd>{formatDateTime(ind.dateUpdated, lang)}</dd>
                        <dt>{t('fields.version')}</dt><dd>{ind.version}</dd>
                      </dl>
                    </Card>
                  </div>
                  {household}
                </>
              }
              side={
                <>
                  {missing.length > 0 && (
                    <section className="rounded-lg border border-warn-line bg-warn-softer p-4 text-warn-strong">
                      <p className="mb-1 font-bold text-warn">{t('individuals.missingData')}</p>
                      <ul className="m-0 pl-[18px] text-[13px] leading-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
                      {can('individualUpdate') && <Link to={`/individuals/${uuid}/edit`} className="mt-2 inline-block text-[13px] font-semibold text-warn">{t('individuals.complete')}</Link>}
                    </section>
                  )}
                  <Card title={t('individuals.tab.history')}>
                    <HistoryList nodes={histNodes.slice(0, 3)} loading={history.isLoading} />
                    {histNodes.length > 3 && <button className="link-btn mt-3" onClick={() => setTab('history')}>{t('individuals.fullHistory')}</button>}
                  </Card>
                </>
              }
            />
          )}
          {tab === 'household' && (household || <Card><EmptyState icon="people" title={t('individuals.noHousehold')} /></Card>)}
          {tab === 'history' && <Card><HistoryList nodes={histNodes} loading={history.isLoading} /></Card>}
        </Page>
      </div>
    </>
  )
}

function HistoryList({ nodes, loading }: { nodes: { historyId: string; version: number; dateUpdated?: string | null; userUpdated?: { username: string } | null }[]; loading: boolean }) {
  const { t, i18n } = useTranslation()
  if (loading) return <div className="skeleton w-4/5" />
  if (!nodes.length) return <p className="text-[13px] text-muted">{t('individuals.noHistory')}</p>
  return (
    <ol className="m-0 flex list-none flex-col gap-3.5 p-0 text-[13px] leading-[18px]">
      {nodes.map((n) => (
        <li key={n.historyId} className="flex gap-2.5">
          <span className="mt-[5px] size-2 shrink-0 rounded-full bg-primary" />
          <span>
            {n.version <= 1 ? t('individuals.historyCreated') : t('individuals.historyUpdated', { version: n.version })}
            <br />
            <span className="text-muted-2">{formatDateTime(n.dateUpdated, i18n.language)} · {n.userUpdated?.username ?? '—'}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
