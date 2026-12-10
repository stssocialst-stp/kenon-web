import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { runAsyncMutation } from '../../api/asyncMutation'
import { toUuid } from '../common/relayId'
import { Shell, nodes } from './EducationPages'
import { DeleteTaskGroupMutation, TaskGroupsQuery } from './taskGroupQueries'

/** Task sources the backend emits approval tasks for (stored in jsonExt.task_sources). */
export const TASK_SOURCES = ['payroll', 'payroll_reject', 'payroll_delete', 'payroll_reconciliation', 'benefit_delete', 'BenefitPlanService', 'import_valid_items', 'import_group_valid_items'] as const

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
      page="/settings/taskGroups" />
  )
}
