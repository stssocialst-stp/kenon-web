import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ComboBox, Select } from '../../ui/Select'
import { EmptyState, ErrorState, Spinner } from '../../ui/states'
import { Alert, BackLink, Card, Page, PageHeader } from '../../ui/layout'
import { toast } from '../../ui/toast'
import { toUuid } from '../common/relayId'
import { TASK_SOURCES } from './TaskGroupsPage'
import { CreateTaskGroupMutation, TaskGroupDetailQuery, UpdateTaskGroupMutation, UserPickQuery } from './taskGroupQueries'

const POLICIES = ['ALL', 'ANY'] as const
type Member = { id: string; username: string; name?: string | null; email?: string | null }

const sourcesOf = (jsonExt?: string | null): string[] => { try { return (JSON.parse(jsonExt || '{}').task_sources as string[]) ?? [] } catch { return [] } }

/** /settings/taskGroups/new | /:id (view) | /:id/edit — task group with members picked by server-side user search. */
export function TaskGroupFormPage({ mode }: { mode: 'new' | 'view' | 'edit' }) {
  const { id: rawId = '' } = useParams()
  const id = toUuid(decodeURIComponent(rawId))
  const { t } = useTranslation()
  const { can } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const readOnly = mode === 'view'
  const detail = useQuery({ queryKey: ['setTaskGroups', 'detail', id], enabled: mode !== 'new', queryFn: () => gqlRequest(TaskGroupDetailQuery, { id }) })
  const g = detail.data?.taskGroup?.edges[0]?.node
  const title = mode === 'new' ? `${t('settings.item.taskGroups')}: ${t('settings.cat.new')}` : g?.code ?? '…'
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: t('settings.item.taskGroups'), to: '/settings/taskGroups' }, { label: title }])

  const [code, setCode] = useState('')
  const [policy, setPolicy] = useState('ANY')
  const [sources, setSources] = useState<string[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [error, setError] = useState<string>()
  const [initial, setInitial] = useState('')
  const snapshot = JSON.stringify([code.trim(), policy, [...sources].sort(), members.map((m) => toUuid(m.id)).sort()])
  const dirty = mode === 'new' || snapshot !== initial
  useEffect(() => {
    if (!g) return
    setCode(g.code); setPolicy(g.completionPolicy); setSources(sourcesOf(g.jsonExt))
    const ms = (g.taskexecutorSet?.edges ?? []).flatMap((e) => (e?.node ? [{ id: e.node.user.id, username: e.node.user.username, name: e.node.user.iUser ? `${e.node.user.iUser.otherNames} ${e.node.user.iUser.lastName}` : null, email: e.node.user.iUser?.email }] : []))
    setMembers(ms)
    setInitial(JSON.stringify([g.code.trim(), g.completionPolicy, [...sourcesOf(g.jsonExt)].sort(), ms.map((m) => toUuid(m.id)).sort()]))
  }, [g])

  // Server-side search: the API filters users by what is typed (users(str:)).
  const [term, setTerm] = useState('')
  const found = useQuery({ queryKey: ['userPick', term], enabled: term.length >= 2, queryFn: () => gqlRequest(UserPickQuery, { str: term }) })
  const options = (found.data?.users?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).filter((u) => !members.some((m) => m.id === u.id))

  const save = useMutation({
    mutationFn: async () => {
      const input = { code: code.trim(), completionPolicy: policy as 'ALL', userIds: members.map((m) => toUuid(m.id)), taskSources: sources }
      if (mode === 'edit') await runAsyncMutation(UpdateTaskGroupMutation, { id: toUuid(g?.uuid ?? id), ...input }, input.code)
      else await runAsyncMutation(CreateTaskGroupMutation, input, input.code)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['setTaskGroups'] })
      toast(t('settings.cat.saved', { name: code.trim() }), 'ok')
      navigate(mode === 'edit' ? `/settings/taskGroups/${rawId}` : '/settings/taskGroups', { replace: true })
    },
    onError: (e) => setError(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message),
  })
  const submit = () => {
    if (!code.trim()) return setError(t('pep.forms.required'))
    if (!members.length) return setError(t('settings.tg.needMember'))
    setError(undefined); save.mutate()
  }

  if (mode !== 'new' && detail.isLoading) return <Spinner label={t('common.loading')} />
  if (detail.isError) return <Page><ErrorState error={detail.error} onRetry={() => void detail.refetch()} /></Page>
  if (mode !== 'new' && !g) return <Page><EmptyState icon="settings" title={t('settings.tg.notFound')}><Link to="/settings/taskGroups">{t('common.back')}</Link></EmptyState></Page>

  const flip = (v: string) => setSources((l) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]))
  return (
    <Page className="max-w-[1100px]">
      <BackLink to="/settings/taskGroups">{t('settings.item.taskGroups')}</BackLink>
      <PageHeader title={title}
        actions={readOnly && can('taskGroupManage') && <Link to={`/settings/taskGroups/${rawId}/edit`} className="btn btn-primary">{t('pep.forms.edit')}</Link>} />
      <Card title={t('settings.tg.general')}>
        <fieldset disabled={readOnly} className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2">
          <label className="field"><span>{t('settings.col.name')} *</span><input value={code} onChange={(e) => setCode(e.target.value)} /></label>
          <label className="field"><span>{t('settings.tg.policy')}</span>
            <Select value={policy} onChange={(e) => setPolicy(e.target.value)}>{POLICIES.map((p) => <option key={p} value={p}>{t(`settings.tg.policies.${p}`)}</option>)}</Select>
          </label>
          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-semibold text-ink-2">{t('settings.tg.sources')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {TASK_SOURCES.map((s) => <label key={s} className="check"><input type="checkbox" checked={sources.includes(s)} onChange={() => flip(s)} /> {t(`settings.tg.src.${s}`)}</label>)}
            </div>
          </div>
        </fieldset>
      </Card>
      <Card title={`${t('settings.tg.members')} (${members.length})`} pad={false}>
        {!readOnly && (
          <div className="border-b border-line p-4">
            <label className="field max-w-xl"><span>{t('settings.tg.addMember')}</span>
              <ComboBox items={options.map((u) => ({ value: u.id, label: u.username, content: u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username, hint: u.username }))}
                value="" onSearch={setTerm} loading={found.isFetching} placeholder={t('common.typeToSearch', { n: 2 })}
                onChange={(v) => { const u = options.find((x) => x.id === v); if (u) setMembers((l) => [...l, { id: u.id, username: u.username, name: u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : null, email: u.iUser?.email }]) }} />
            </label>
          </div>
        )}
        {members.length === 0 ? <EmptyState icon="people" title={t('settings.tg.noMembers')} /> : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>{t('users.username')}</th><th>{t('users.name')}</th><th><span className="sr-only">{t('common.actions')}</span></th></tr></thead>
              <tbody>{members.map((m) => (
                <tr key={m.id}>
                  <td className="font-semibold">{m.username}</td>
                  <td className="text-ink-2">{m.name ?? '—'}{m.email && <div className="text-xs text-muted">{m.email}</div>}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link to={`/settings/users/${encodeURIComponent(m.id)}`} className="btn btn-sm">{t('common.viewShort')}</Link>{' '}
                    {!readOnly && <button type="button" className="btn btn-sm btn-danger" onClick={() => setMembers((l) => l.filter((x) => x.id !== m.id))}>{t('settings.tg.remove')}</button>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Card>
      {error && <Alert kind="error">{error}</Alert>}
      {!readOnly && (
        <div className="flex justify-end gap-2">
          <Link to={mode === 'edit' ? `/settings/taskGroups/${rawId}` : '/settings/taskGroups'} className="btn">{t('school.cancelBtn')}</Link>
          <button type="button" className="btn btn-primary" disabled={save.isPending || !dirty} title={dirty ? undefined : t('settings.tg.noChanges')} onClick={submit}>{save.isPending ? t('school.saving') : dirty ? t('pep.forms.save') : t('settings.tg.noChanges')}</button>
        </div>
      )}
    </Page>
  )
}
