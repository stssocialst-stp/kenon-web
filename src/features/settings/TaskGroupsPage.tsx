import { Select } from '../../ui/Select'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { fetchAllNodes } from '../../api/fetchAll'
import { runAsyncMutation } from '../../api/asyncMutation'
import { toUuid } from '../common/relayId'
import { PepUsersQuery } from '../pep/queries'
import { SaveDialog, Shell, nodes } from './EducationPages'
import { CreateTaskGroupMutation, DeleteTaskGroupMutation, TaskGroupsQuery, UpdateTaskGroupMutation } from './taskGroupQueries'

/** Task sources the backend emits approval tasks for (stored in jsonExt.task_sources). */
export const TASK_SOURCES = ['payroll', 'payroll_reject', 'payroll_delete', 'payroll_reconciliation', 'benefit_delete', 'BenefitPlanService', 'import_valid_items', 'import_group_valid_items'] as const
const POLICIES = ['ALL', 'ANY'] as const

type Group = { id: string; uuid?: string | null; code: string; completionPolicy: string; jsonExt?: string | null
  taskexecutorSet: { edges: ({ node?: { id: string; user: { id: string; username: string } } | null } | null)[] } }

const sourcesOf = (g: Group): string[] => { try { return (JSON.parse(g.jsonExt || '{}').task_sources as string[]) ?? [] } catch { return [] } }

export function TaskGroupsPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['setTaskGroups'], queryFn: () => gqlRequest(TaskGroupsQuery) })
  const rows = nodes<Group>(q.data?.taskGroup as never)
  return (
    <Shell<Group> kind="taskGroups" right="taskGroupManage" deleteRight="taskGroupDelete" queryKey="setTaskGroups" rows={rows} query={q} name={(r) => r.code} search={(r) => r.code}
      head={[t('settings.col.name'), t('settings.tg.policy'), t('settings.tg.members'), t('settings.tg.sources')]}
      cells={(r) => [r.code, t(`settings.tg.policies.${r.completionPolicy}`, { defaultValue: r.completionPolicy }),
        nodes(r.taskexecutorSet).map((x) => x.user.username).join(', ') || '—', sourcesOf(r).map((s) => t(`settings.tg.src.${s}`, { defaultValue: s })).join(', ') || '—']}
      remove={(r) => runAsyncMutation(DeleteTaskGroupMutation, { ids: [toUuid(r.uuid ?? r.id)] }, r.code)}
      form={(row, close) => <TaskGroupDialog row={row} onClose={close} />} />
  )
}

function TaskGroupDialog({ row, onClose }: { row?: Group; onClose(): void }) {
  const { t } = useTranslation()
  const users = useQuery({ queryKey: ['pepUsers'], queryFn: () => fetchAllNodes(PepUsersQuery, {}, (r) => r.users), staleTime: 300_000 })
  const [code, setCode] = useState(row?.code ?? '')
  const [policy, setPolicy] = useState(row?.completionPolicy ?? 'ANY')
  const [members, setMembers] = useState<string[]>(() => (row ? nodes(row.taskexecutorSet).map((x) => toUuid(x.user.id)) : []))
  const [sources, setSources] = useState<string[]>(() => (row ? sourcesOf(row) : []))
  const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  const input = { code: code.trim(), completionPolicy: policy as 'ALL', userIds: members, taskSources: sources }
  return (
    <SaveDialog wide title={row ? row.code : `${t('settings.item.taskGroups')}: ${t('settings.cat.new')}`} queryKey="setTaskGroups" name={input.code} onClose={onClose}
      validate={() => (!input.code ? t('pep.forms.required') : !members.length ? t('settings.tg.needMember') : undefined)}
      save={() => row ? runAsyncMutation(UpdateTaskGroupMutation, { id: toUuid(row.uuid ?? row.id), ...input }, input.code) : runAsyncMutation(CreateTaskGroupMutation, input, input.code)}>
      <label className="field"><span>{t('settings.col.name')} *</span><input value={code} onChange={(e) => setCode(e.target.value)} /></label>
      <label className="field"><span>{t('settings.tg.policy')}</span>
        <Select value={policy} onChange={(e) => setPolicy(e.target.value)}>{POLICIES.map((p) => <option key={p} value={p}>{t(`settings.tg.policies.${p}`)}</option>)}</Select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">{t('settings.tg.sources')}</legend>
        <div className="grid gap-1 sm:grid-cols-2">
          {TASK_SOURCES.map((s) => <label key={s} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sources.includes(s)} onChange={() => setSources(flip(sources, s))} /> {t(`settings.tg.src.${s}`)}</label>)}
        </div>
      </fieldset>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">{t('settings.tg.members')} *</legend>
        <div className="grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
          {(users.data?.nodes ?? []).map((u) => {
            const id = toUuid(u.id)
            return <label key={u.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={members.includes(id)} onChange={() => setMembers(flip(members, id))} /> {u.iUser ? `${u.iUser.otherNames} ${u.iUser.lastName}` : u.username} <span className="text-ink-3">({u.username})</span></label>
          })}
        </div>
      </fieldset>
    </SaveDialog>
  )
}
