import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { ageFrom } from '../../ui/format'
import { SkeletonRows } from '../../ui/states'
import { readIndividual } from '../individuals/mapping'
import { GroupMembersQuery } from '../individuals/queries'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { MemberDialog } from './GroupForms'
import { RemoveIndividualFromGroupMutation } from './queries'

const ROLE_ORDER = ['HEAD', 'SPOUSE']

type Editing = { uuid: string; individualUuid: string; name: string; role: never | null; recipientType: never | null }

export function MembersTable({ groupId, highlight, editable, adding, onAddClose }: { groupId: string; highlight?: string; editable?: boolean; adding?: boolean; onAddClose?(): void }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [removing, setRemoving] = useState<{ uuid: string; name: string; head: boolean } | null>(null)
  const remove = useMutation({
    mutationFn: (r: { uuid: string; name: string }) => runAsyncMutation(RemoveIndividualFromGroupMutation, { ids: [r.uuid] }, t('groups.members.removeLabel', { name: r.name })),
    onSuccess: async (_d, r) => { await Promise.all(['groupMembers', 'group', 'groups'].map((k) => qc.invalidateQueries({ queryKey: [k] }))); toast(t('groups.members.removed', { name: r.name }), 'ok'); setRemoving(null) },
    onError: (e) => { toast((e as Error).message, 'error'); setRemoving(null) },
  })
  const q = useQuery({ queryKey: ['groupMembers', groupId], queryFn: () => gqlRequest(GroupMembersQuery, { groupId }) })
  const members = (q.data?.groupIndividual?.edges ?? [])
    .flatMap((e) => (e?.node ? [e.node] : []))
    .sort((a, b) => {
      const ra = ROLE_ORDER.indexOf(a.role ?? ''), rb = ROLE_ORDER.indexOf(b.role ?? '')
      return (ra < 0 ? 9 : ra) - (rb < 0 ? 9 : rb) || (ageFrom(b.individual.dob) ?? 0) - (ageFrom(a.individual.dob) ?? 0)
    })
  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th>{t('fields.name')}</th>
            <th>{t('fields.kinship')}</th>
            <th className="text-right">{t('fields.age')}</th>
            <th>{t('fields.sex')}</th>
            <th>{t('fields.recipient')}</th>
            <th>{t('fields.status')}</th>
            {editable && <th />}
          </tr>
        </thead>
        <tbody>
          {q.isLoading && <SkeletonRows cols={editable ? 7 : 6} rows={3} />}
          {members.map((m) => {
            const v = readIndividual(m.individual)
            const uuid = m.individual.uuid ?? m.individual.id
            const toValidate = readIndividual({ ...m.individual, jsonExt: m.jsonExt }).kinshipToValidate || v.kinshipToValidate
            return (
              <tr key={m.id} className={uuid === highlight ? 'bg-row-hover' : undefined}>
                <td>{uuid === highlight ? <b>{v.fullName}</b> : <Link className="font-semibold text-ink no-underline hover:underline" to={`/individuals/${uuid}`}>{v.fullName}</Link>}</td>
                <td>{m.role ? t(`role.${m.role}`) : '—'}</td>
                <td className="num">{ageFrom(m.individual.dob) ?? '—'}</td>
                <td>{v.sex ? t(`sex.${v.sex}`) : '—'}</td>
                <td>{m.recipientType ? t(`recipient.${m.recipientType}`) : '—'}</td>
                <td><span className={`badge ${toValidate ? 'badge-warn' : 'badge-ok'}`}>{toValidate ? t('groups.toValidate') : t('groups.validated')}</span></td>
                {editable && <td className="whitespace-nowrap text-right">
                  <button type="button" className="btn btn-sm" onClick={() => setEditing({ uuid: m.uuid ?? m.id, individualUuid: uuid, name: v.fullName, role: m.role as never, recipientType: m.recipientType as never })}>{t('pep.forms.edit')}</button>{' '}
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => setRemoving({ uuid: m.uuid ?? m.id, name: v.fullName, head: m.role === 'HEAD' })}>{t('groups.members.remove')}</button>
                </td>}
              </tr>
            )
          })}
        </tbody>
      </table>
      {(adding || editing) && <MemberDialog groupId={groupId} member={editing ?? undefined} onClose={() => { setEditing(null); onAddClose?.() }} />}
      {removing && <ConfirmDialog danger title={t('groups.members.removeTitle', { name: removing.name })} confirmLabel={t('groups.members.remove')} busy={remove.isPending}
        message={removing.head ? t('groups.members.removeHead') : t('groups.members.removeMsg')} onConfirm={() => remove.mutate(removing)} onCancel={() => setRemoving(null)} />}
    </div>
  )
}
