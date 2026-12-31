import { Select } from '../../ui/Select'
import { useEffect, useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { AttachmentsCard } from './AttachmentsCard'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { formatDate, formatDateTime, initials } from '../../ui/format'
import { Alert, BackLink, Card, Page } from '../../ui/layout'
import { DetailHeader } from '../common/DetailParts'
import type { TicketStatus } from '../../gql/graphql'
import { useStaffUsers, leafCategories, daysSince, daysUntil, priorityColor, reporterLabel, STATUS_BADGE, useTicketLookups } from './mapping'
import { InvolvedPartiesQuery, FunctionalAreasQuery, DeleteTicketMutation, TicketCommentsQuery, TicketDetailQuery, UpdateTicketMutation } from './queries'
import { runAsyncMutation } from '../../api/asyncMutation'
import { SaveDialog } from '../settings/EducationPages'
import { toUuid } from '../common/relayId'

type Tk = { id: string; code?: string | null; title?: string | null; description?: string | null; priority?: { id: string } | null; category?: { id: string } | null; channel?: { id: string } | null; flags?: { id: string } | null; involvesChildren?: boolean | null; attendingStaff?: { id: string; username: string } | null }

function EditTicketDialog({ tk, ticketId, onClose }: { tk: Tk; ticketId: string; onClose(): void }) {
  const { t } = useTranslation()
  const lookups = useTicketLookups()
  const [f, setF] = useState({ title: tk.title ?? '', description: tk.description ?? '', priorityId: tk.priority?.id ?? '', categoryId: tk.category?.id ?? '', channelId: tk.channel?.id ?? '', flagsId: tk.flags?.id ?? '', attendingStaffId: tk.attendingStaff ? toUuid(tk.attendingStaff.id) : '' })
  const staff = useStaffUsers()
  const sel = (k: 'priorityId' | 'categoryId' | 'channelId' | 'flagsId' | 'attendingStaffId', label: string, opts: { id: string; nome: string }[] | undefined, required: boolean) => (
    <label className="field"><span>{label}{required && ' *'}</span>
      <Select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
        <option value="">{required ? t('common.select') : '—'}</option>
        {opts?.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
      </Select>
    </label>
  )
  return (
    <SaveDialog wide title={tk.code ?? ''} queryKey="ticket" extraKeys={['tickets']} name={tk.code ?? ''} onClose={onClose}
      validate={() => (!f.title.trim() || !f.categoryId || !f.channelId ? t('pep.forms.required') : undefined)}
      save={() => runAsyncMutation(UpdateTicketMutation, { id: toUuid(ticketId), title: f.title.trim(), description: f.description.trim(), priorityId: f.priorityId || null, categoryId: f.categoryId, channelId: f.channelId, flagsId: f.flagsId || null, attendingStaffId: f.attendingStaffId || null }, t('grievances.updateLabel', { code: tk.code ?? '' }))}>
      <label className="field sm:col-span-2"><span>{t('grievances.form.titleField')} *</span><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      {sel('categoryId', t('grievances.category'), leafCategories(lookups.data?.categories), true)}
      {sel('channelId', t('grievances.channel'), lookups.data?.channels, true)}
      {sel('priorityId', t('grievances.priority'), lookups.data?.priorities, false)}
      {sel('flagsId', t('grievances.flags'), lookups.data?.flags, false)}
      {sel('attendingStaffId', t('grievances.assignee'), staff.data, false)}
      <label className="field sm:col-span-2"><span>{t('grievances.description')}</span><textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
    </SaveDialog>
  )
}
import { useTicketChange } from './useTicketChange'

export function GrievanceDetailPage() {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can, user } = useAuth()
  const q = useQuery({ queryKey: ['ticket', id], queryFn: () => gqlRequest(TicketDetailQuery, { id }) })
  const comments = useQuery({ queryKey: ['ticketComments', id], enabled: can('ticketCommentsView'), queryFn: () => gqlRequest(TicketCommentsQuery, { ticket: id }) })
  const tk = q.data?.tickets?.edges[0]?.node
  useBreadcrumbs([{ label: t('nav.section.programmes') }, { label: t('nav.grievances'), to: '/grievances' }, { label: tk?.code ?? '…' }])
  const change = useTicketChange(tk)
  const [comment, setComment] = useState('')
  const [editing, setEditing] = useState(false)
  const [resolving, setResolving] = useState(false)
  const [resolution, setResolution] = useState('')
  const [admitting, setAdmitting] = useState(false)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [parties, setParties] = useState<string[]>([])
  const [resolvedOn, setResolvedOn] = useState(new Date().toISOString().slice(0, 10))
  const [deleting, setDeleting] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const navigate = useNavigate()
  const qc = useQueryClient()

  const staff = useStaffUsers(can('ticketUpdate'))
  const me = staff.data?.find((u) => u.username === user?.username)
  const [assigning, setAssigning] = useState(false)
  const involved = useQuery({ queryKey: ['involvedParties'], enabled: resolving, queryFn: () => gqlRequest(InvolvedPartiesQuery), staleTime: 300_000 })
  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (q.isError) return <Page><ErrorState error={q.error} onRetry={() => void q.refetch()} /></Page>
  if (!tk) return <Page><EmptyState icon="chat" title={t('grievances.notFound')}><Link to="/grievances">{t('grievances.backToList')}</Link></EmptyState></Page>

  const canEdit = can('ticketUpdate'), canSeeComments = can('ticketCommentsView'), canComment = can('ticketComment') && canSeeComments, canDelete = can('ticketDelete'), canAdmit = can('ticketAdmit'), canResolve = can('ticketResolve')
  const opened = daysSince(tk.dateCreated)
  const due = daysUntil(tk.dueDate)
  const isOpen = ['RECEIVED', 'OPEN', 'IN_PROGRESS'].includes(tk.status)
  const reporter = reporterLabel(tk, t('grievances.anonymous'))
  const list = (comments.data?.comments?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const move = (status: TicketStatus) => void change.save({ status })
  const submitComment = async (e: FormEvent) => {
    e.preventDefault()
    if (await change.save({ comment })) setComment('')
  }
  const submitResolution = async (e: FormEvent) => {
    e.preventDefault()
    if (await change.save({ status: 'RESOLVED', comment: resolution, parties, resolutionDate: resolvedOn })) { setResolving(false); setResolution(''); setParties([]) }
  }

  const assignToMe = async () => {
    if (!me) return
    setAssigning(true)
    try {
      await runAsyncMutation(UpdateTicketMutation, { id: toUuid(tk.id), attendingStaffId: me.id }, t('grievances.updateLabel', { code: tk.code ?? '' }))
      await Promise.all([qc.invalidateQueries({ queryKey: ['ticket'] }), qc.invalidateQueries({ queryKey: ['tickets'] })])
      toast(t('grievances.assignedToMe'), 'ok')
    } catch (e) { toast(e instanceof Error ? e.message : String(e), 'error') } finally { setAssigning(false) }
  }

  const removeTicket = async () => {
    setDeleteBusy(true)
    try {
      await runAsyncMutation(DeleteTicketMutation, { ids: [toUuid(tk.id)] }, t('grievances.deleteLabel', { code: tk.code ?? '' }))
      toast(t('grievances.deleted', { code: tk.code ?? '' }))
      await qc.invalidateQueries({ queryKey: ['tickets'] }); void qc.invalidateQueries({ queryKey: ['ticketCounts'] })
      navigate('/grievances')
    } catch (e) { toast(e instanceof Error ? e.message : String(e), 'error') } finally { setDeleteBusy(false) }
  }

  return (
    <>
      <DetailHeader>
        <BackLink to="/grievances">{t('nav.grievances')}</BackLink>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[26px] leading-[34px] font-bold">{tk.title}</h1>
            <p className="mt-1 text-sm text-muted">
              <span className="font-mono">{tk.code}</span>
              {opened != null && <> · {opened === 0 ? t('grievances.openedToday') : t('grievances.openedAgo', { age: t('grievances.days', { count: opened }) })}</>}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <span className={`badge ${STATUS_BADGE[tk.status]}`}>{t(`grievances.status.${tk.status}`)}</span>
              {tk.priority && <span className="badge badge-neutral"><span aria-hidden="true" className="mr-1.5 inline-block size-2 rounded-full" style={{ background: priorityColor(tk.priority.ordem) }} />{t('grievances.priorityBadge', { p: tk.priority.nome.toLowerCase() })}</span>}
            </div>
          </div>
          {(
            <div className="flex flex-wrap gap-2">
              <a className="btn" href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/grievances/${toUuid(tk.id)}/print`} target="_blank" rel="noopener">{t('grievances.print.action')}</a>
              {canEdit && isOpen && me && toUuid(tk.attendingStaff?.id ?? '') !== me.id && <button className="btn" disabled={assigning} onClick={() => void assignToMe()}>{assigning && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.assignToMe')}</button>}
              {canEdit && <button className="btn" onClick={() => setEditing(true)}>{t('pep.forms.edit')}</button>}
              {canAdmit && tk.status === 'RECEIVED' && <button className="btn" disabled={change.saving} onClick={() => setAdmitting(true)}>{t('grievances.startAnalysis')}</button>}
              {canAdmit && tk.status === 'RECEIVED' && <button className="btn" disabled={change.saving} onClick={() => setRejecting(true)}>{t('grievances.reject')}</button>}
              {canResolve && (tk.status === 'OPEN' || tk.status === 'IN_PROGRESS') && <button className="btn btn-primary" disabled={change.saving} onClick={() => setResolving(true)}>{t('grievances.resolve')}</button>}
              {canDelete && <button className="btn btn-danger" disabled={change.saving} onClick={() => setDeleting(true)}>{t('grievances.deleteTicket')}</button>}
              {canEdit && !isOpen && <button className="btn" disabled={change.saving} onClick={() => move('IN_PROGRESS')}>{t('grievances.reopen')}</button>}
            </div>
          )}
        </div>
      </DetailHeader>
      {deleting && <ConfirmDialog danger busy={deleteBusy} title={t('grievances.deleteTitle')} message={t('grievances.deleteConfirm', { code: tk.code ?? '' })} confirmLabel={t('grievances.deleteTicket')} onConfirm={() => void removeTicket()} onCancel={() => setDeleting(false)} />}
      {editing && <EditTicketDialog tk={tk} ticketId={tk.id} onClose={() => setEditing(false)} />}
      <Page>
        {change.error && <Alert kind="error">{change.error.join(' ')}</Alert>}
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Card title={t('grievances.description')}>
              <p className="text-sm whitespace-pre-line text-ink-2">{tk.description || <span className="missing">{t('common.notFilled')}</span>}</p>
              {tk.resolutionAgreements && (
                <div className="mt-4 rounded-md bg-ok-soft p-3 text-sm text-ok">
                  <b>{t('grievances.resolution')}:</b> {tk.resolutionAgreements}
                </div>
              )}
            </Card>
            <AttachmentsCard ticketUuid={toUuid(tk.id)} code={tk.code ?? ''} />
            <Card title={t('grievances.followUp')}>
              <ol className="flex flex-col gap-4">
                {canSeeComments && list.map((c) => {
                  const who = [c.commenterFirstName, c.commenterLastName].filter(Boolean).join(' ') || c.userCreated?.username || '—'
                  return (
                    <li key={c.id} className="flex gap-3">
                      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{initials(who)}</span>
                      <div>
                        <p className="text-sm"><b>{who}</b> <span className="text-muted">· {formatDateTime(c.dateCreated, lang)}</span></p>
                        <p className="mt-0.5 text-sm whitespace-pre-line text-ink-2">{c.comment}</p>
                      </div>
                    </li>
                  )
                })}
                <li className="flex gap-3">
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-soft text-xs font-bold text-ink-2">{initials(tk.userCreated?.username ?? '?')}</span>
                  <p className="pt-1.5 text-sm"><b>{tk.userCreated?.username}</b> <span className="text-muted">{t('grievances.registered')}{tk.channel && ` · ${t('grievances.channel').toLowerCase()} ${tk.channel.nome}`} · {formatDateTime(tk.dateCreated, lang)}</span></p>
                </li>
              </ol>
              {comments.isLoading && <p className="mt-2 text-sm text-muted">{t('common.loading')}</p>}
              {canComment && (
                <form onSubmit={submitComment} className="mt-5 flex flex-col gap-2 border-t border-line-soft pt-4">
                  <label className="field">
                    {t('grievances.newComment')}
                    <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('grievances.commentPlaceholder')} />
                  </label>
                  <div className="flex justify-end">
                    <button type="submit" className="btn btn-primary" disabled={change.saving || !comment.trim()}>
                      {change.saving && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.send')}
                    </button>
                  </div>
                </form>
              )}
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <Card title={t('grievances.details')} as="aside">
              <dl className="kv">
                <dt>{t('fields.status')}</dt><dd>{t(`grievances.status.${tk.status}`)}</dd>
                <dt>{t('grievances.priority')}</dt><dd>{tk.priority?.nome ?? '—'}</dd>
                <dt>{t('grievances.category')}</dt><dd>{tk.category ? (tk.category.parent ? `${tk.category.parent.nome} › ${tk.category.nome}` : tk.category.nome) : '—'}</dd>
                <dt>{t('grievances.channel')}</dt><dd>{tk.channel?.nome ?? '—'}</dd>
                {tk.flags && <><dt>{t('grievances.flags')}</dt><dd><span className="badge badge-warn whitespace-normal">{tk.flags.nome}</span></dd></>}
                <dt>{t('grievances.assignee')}</dt><dd className={tk.attendingStaff ? undefined : 'missing'}>{tk.attendingStaff?.username ?? t('grievances.unassigned')}</dd>
                <dt>{t('grievances.received')}</dt><dd>{formatDate(tk.dateCreated, lang)}</dd>
                {tk.dateOfIncident && <><dt>{t('grievances.incidentDate')}</dt><dd>{formatDate(tk.dateOfIncident, lang)}</dd></>}
                <dt>{t('grievances.dueDate')}</dt>
                <dd className={due != null && due < 0 && isOpen ? 'font-semibold text-danger' : undefined}>
                  {tk.dueDate ? formatDate(tk.dueDate, lang) : '—'}
                  {due != null && isOpen && <> · {due < 0 ? t('grievances.overdue') : t('grievances.daysLeft', { count: due })}</>}
                </dd>
                {tk.involvesChildren && <><dt>{t('grievances.involvesChildren')}</dt><dd>✓</dd></>}
                {tk.functionalArea && <><dt>{t('grievances.functionalArea')}</dt><dd>{tk.functionalArea.name}</dd></>}
                {tk.admissionDate && <><dt>{t('grievances.admitted')}</dt><dd>{formatDate(tk.admissionDate, lang)}{tk.admittedBy && ` · ${tk.admittedBy.username}`}</dd></>}
                {tk.rejectionReason && <><dt>{t('grievances.rejectReason')}</dt><dd>{tk.rejectionReason}</dd></>}
                {tk.resolutionDate && <><dt>{t('grievances.resolutionDate')}</dt><dd>{formatDate(tk.resolutionDate, lang)}{tk.resolvedBy && ` · ${tk.resolvedBy.username}`}</dd></>}
                {(tk.involvedParties?.edges.length ?? 0) > 0 && <><dt>{t('grievances.involvedParties')}</dt><dd>{tk.involvedParties!.edges.flatMap((e) => (e?.node ? [e.node.nome] : [])).join(', ')}</dd></>}
              </dl>
            </Card>
            <Card title={t('grievances.reporter')} as="aside">
              <p className="font-semibold">{reporter ?? '—'}</p>
              <p className="mt-0.5 text-sm text-muted">{[tk.reporterNia && `NIA ${tk.reporterNia}`, tk.reporterIdNumber, tk.reporterGender && t(`grievances.form.${tk.reporterGender === 'F' ? 'female' : 'male'}`), tk.reporterDob && formatDate(String(tk.reporterDob), lang)].filter(Boolean).join(' · ')}</p>
              <p className="text-sm text-muted">{[tk.reporterDistrict?.name, tk.reporterLocality, tk.reporterPhone, tk.reporterOtherContact].filter(Boolean).join(' · ')}</p>
              {tk.reporterTypeName === 'individual' && tk.reporterId && !tk.isAnonymous && (
                <Link to={`/individuals/${tk.reporterId}`} className="btn btn-sm mt-3">{t('grievances.openIndividual')}</Link>
              )}
            </Card>
          </div>
        </div>
      </Page>
      {admitting && <AdmitDialog tk={tk} saving={change.saving} onClose={() => setAdmitting(false)} onAdmit={async (admit) => { if (await change.save({ status: 'OPEN', admit })) setAdmitting(false) }} />}
      {rejecting && (
        <Dialog title={t('grievances.rejectTitle')} onClose={() => setRejecting(false)}
          actions={<>
            <button className="btn" onClick={() => setRejecting(false)}>{t('common.cancel')}</button>
            <button className="btn btn-danger" disabled={change.saving || !reason.trim()} onClick={async () => { if (await change.save({ status: 'REJECTED', comment: reason })) { setRejecting(false); setReason('') } }}>{t('grievances.reject')}</button>
          </>}>
          <label className="field">{t('grievances.rejectReason')} *<textarea rows={4} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
        </Dialog>
      )}
      {resolving && (
        <Dialog
          title={t('grievances.resolveTitle')}
          onClose={() => setResolving(false)}
          actions={<>
            <button className="btn" onClick={() => setResolving(false)}>{t('common.cancel')}</button>
            <button className="btn btn-primary" form="resolve-form" type="submit" disabled={change.saving || !resolution.trim() || parties.length === 0}>
              {change.saving && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.resolve')}
            </button>
          </>}
        >
          <form id="resolve-form" onSubmit={submitResolution}>
            <label className="field">
              {t('grievances.resolution')}
              <textarea rows={4} value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder={t('grievances.resolutionPlaceholder')} />
            </label>
            <label className="field mt-4 w-48">{t('grievances.resolutionDate')}<input type="date" max={new Date().toISOString().slice(0, 10)} value={resolvedOn} onChange={(e) => setResolvedOn(e.target.value)} /></label>
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-semibold">{t('grievances.involvedParties')} *</legend>
              <div className="grid gap-1 sm:grid-cols-2">
                {(involved.data?.ticketInvolvedParties?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((ip) => (
                  <label key={ip.id} className="check"><input type="checkbox" checked={parties.includes(ip.id)} onChange={() => setParties((l) => (l.includes(ip.id) ? l.filter((x) => x !== ip.id) : [...l, ip.id]))} /> {ip.nome}</label>
                ))}
              </div>
            </fieldset>
          </form>
        </Dialog>
      )}
    </>
  )
}

/** admitTicket decodes both ids, so they go as Relay ids. It needs a priority and a functional area (a role) on the backend. */
function AdmitDialog({ tk, saving, onClose, onAdmit }: { tk: Tk; saving: boolean; onClose(): void; onAdmit(a: { priorityId: string; functionalAreaId: string; involvesChildren: boolean; attendingStaffId?: string }): void }) {
  const { t } = useTranslation()
  const lookups = useTicketLookups()
  const roles = useQuery({ queryKey: ['functionalAreas'], queryFn: () => gqlRequest(FunctionalAreasQuery), staleTime: 300_000 })
  const [picked, setPriority] = useState('')
  const priorityId = picked || (tk.priority?.id ?? '')
  const [functionalAreaId, setArea] = useState('')
  const { can } = useAuth()
  const canAssign = can('ticketUpdate')
  const staff = useStaffUsers(canAssign)
  const [assignee, setAssignee] = useState('')
  const high = lookups.data?.priorities?.find((o) => o.codigo === 'ALTA')
  const [children, setChildren] = useState(!!tk.involvesChildren)
  // Grievances involving children must be High priority: pick it automatically.
  useEffect(() => { if (children && high) setPriority(high.id) }, [children, high])
  const childRule = children && !!priorityId && priorityId !== high?.id
  return (
    <Dialog title={t('grievances.startAnalysis')} onClose={onClose}
      actions={<>
        <button className="btn" onClick={onClose}>{t('common.cancel')}</button>
        <button className="btn btn-primary" disabled={saving || !priorityId || !functionalAreaId || childRule} onClick={() => onAdmit({ priorityId, functionalAreaId, involvesChildren: children, attendingStaffId: assignee || undefined })}>
          {saving && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.startAnalysis')}
        </button>
      </>}>
      <div className="grid gap-4">
        <label className="check"><input type="checkbox" checked={children} onChange={(e) => setChildren(e.target.checked)} /> {t('grievances.involvesChildren')}</label>
        <label className="field"><span>{t('grievances.priority')} *</span>
          <Select value={priorityId} onChange={(e) => setPriority(e.target.value)}>
            <option value="">{t('common.select')}</option>
            {lookups.data?.priorities?.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
          </Select>
          {childRule && <span className="text-sm text-danger">{t('grievances.childrenHigh')}</span>}
        </label>
        <label className="field"><span>{t('grievances.functionalArea')} *</span>
          <Select value={functionalAreaId} onChange={(e) => setArea(e.target.value)}>
            <option value="">{t('common.select')}</option>
            {(roles.data?.role?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </Select>
        </label>
        {canAssign && (
          <label className="field"><span>{t('grievances.assignee')}</span>
            <Select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
              <option value="">{t('grievances.unassigned')}</option>
              {staff.data?.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </Select>
          </label>
        )}
      </div>
    </Dialog>
  )
}
