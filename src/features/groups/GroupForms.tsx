import { Select } from '../../ui/Select'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { Dialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { decodeId, useLocations, useLocalities } from '../common/locations'
import { toUuid } from '../common/relayId'
import { IndividualListQuery } from '../individuals/queries'
import { Picker, useDebounced } from '../school/parts'
import { AddIndividualToGroupMutation, CreateGroupMutation, EditIndividualInGroupMutation, UpdateGroupMutation } from './queries'

export const ROLES = ['HEAD', 'SPOUSE', 'SON', 'DAUGHTER', 'FATHER', 'MOTHER', 'GRANDFATHER', 'GRANDMOTHER', 'GRANDSON', 'GRANDDAUGHTER', 'BROTHER', 'SISTER', 'OTHER_RELATIVE', 'NOT_RELATED'] as const
export const RECIPIENTS = ['PRIMARY', 'SECONDARY'] as const
type Role = (typeof ROLES)[number]
type Recipient = (typeof RECIPIENTS)[number]

const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)

function useSave(fn: () => Promise<unknown>, keys: string[], done: string, onClose: () => void) {
  const qc = useQueryClient()
  const [error, setError] = useState<string>()
  const m = useMutation({
    mutationFn: fn,
    onSuccess: async () => { await Promise.all(keys.map((k) => qc.invalidateQueries({ queryKey: [k] }))); toast(done, 'ok'); onClose() },
    onError: (e) => setError(errText(e)),
  })
  return { m, error, setError }
}

type Ind = { id: string; uuid?: string | null; firstName: string; lastName: string; dob?: string | null }
function IndividualPicker({ picked, onPick, error }: { picked: Ind | null; onPick(v: Ind | null): void; error?: string }) {
  const { t } = useTranslation()
  const [term, setTerm] = useState('')
  const q = useDebounced(term)
  const search = useQuery({ queryKey: ['individuals', 'pick', q], queryFn: () => gqlRequest(IndividualListQuery, { first: 8, search: q }), enabled: !picked && q.length >= 2 })
  const options = (search.data?.individual?.edges ?? []).flatMap((e) => (e?.node ? [e.node as Ind] : []))
  return (
    <Picker<Ind> label={t('groups.form.individual')} required loading={search.isFetching} picked={picked} onPick={onPick} term={term} setTerm={setTerm} options={options} error={error}
      render={(o) => <>{o.firstName} {o.lastName}{o.dob && <span className="text-ink-3"> · {o.dob}</span>}</>}
      describe={(o) => <b>{o.firstName} {o.lastName}</b>} />
  )
}

function Actions({ onClose, busy, onSave, label }: { onClose(): void; busy: boolean; onSave(): void; label?: string }) {
  const { t } = useTranslation()
  return <>
    <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
    <button type="button" className="btn btn-primary" disabled={busy} onClick={onSave}>{busy ? t('school.saving') : label ?? t('pep.forms.save')}</button>
  </>
}

/** Create (with its head) or edit a household's code and locality. */
export function GroupDialog({ group, onClose, onCreated }: {
  group?: { uuid: string; code: string; location?: { id: string; uuid?: string | null; type?: string | null; parent?: { uuid?: string | null } | null } | null }
  onClose(): void; onCreated?(code: string): void
}) {
  const { t } = useTranslation()
  const loc = group?.location
  const [code, setCode] = useState(group?.code ?? '')
  const [district, setDistrict] = useState((loc?.type === 'D' ? loc.uuid : loc?.parent?.uuid) ?? '')
  const [locality, setLocality] = useState(loc?.type === 'W' ? loc.id : '')
  const [head, setHead] = useState<Ind | null>(null)
  const districts = useLocations('D')
  const localities = useLocalities(district || null, !!district)
  const locationId = decodeId(locality || districts.data?.find((d) => d.uuid === district)?.id || '') ?? undefined
  const { m, error, setError } = useSave(
    () => group
      ? runAsyncMutation(UpdateGroupMutation, { id: group.uuid, code: code.trim(), locationId }, t('groups.form.editLabel', { code: code.trim() }))
      : runAsyncMutation(CreateGroupMutation, { code: code.trim(), locationId, individualsData: [{ individualId: toUuid(head!.uuid ?? head!.id), role: 'HEAD', recipientType: 'PRIMARY' }] }, t('groups.form.newLabel', { code: code.trim() })),
    ['groups', 'group', 'groupMembers'], t('groups.form.saved'), () => { onCreated?.(code.trim()); onClose() },
  )
  const save = () => {
    if (!code.trim() || !district || (!group && !head)) return setError(t('pep.forms.required'))
    setError(undefined); m.mutate()
  }
  return (
    <Dialog title={group ? t('groups.form.edit', { code: group.code }) : t('groups.form.new')} onClose={onClose}
      actions={<Actions onClose={onClose} busy={m.isPending} onSave={save} />}>
      <div className="grid gap-4">
        <label className="field"><span>{t('groups.form.code')} *</span><input value={code} onChange={(e) => setCode(e.target.value)} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field"><span>{t('fields.district')} *</span>
            <Select value={district} onChange={(e) => { setDistrict(e.target.value); setLocality('') }}>
              <option value="">{t('pep.forms.choose')}</option>
              {(districts.data ?? []).map((d) => <option key={d.uuid} value={d.uuid}>{d.name}</option>)}
            </Select>
          </label>
          <label className="field"><span>{t('groups.form.locality')}</span>
            <Select value={locality} onChange={(e) => setLocality(e.target.value)} disabled={!district}>
              <option value="">—</option>
              {(localities.data ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </label>
        </div>
        {!group && <IndividualPicker picked={head} onPick={setHead} />}
        {!group && <p className="text-[13px] text-ink-3">{t('groups.form.headHint')}</p>}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </Dialog>
  )
}

/** Add a person to the household, or change a member's role / recipient type. */
export function MemberDialog({ groupId, member, onClose }: {
  groupId: string
  member?: { uuid: string; individualUuid: string; name: string; role: Role | null; recipientType: Recipient | null }
  onClose(): void
}) {
  const { t } = useTranslation()
  const [ind, setInd] = useState<Ind | null>(null)
  const [role, setRole] = useState<Role>(member?.role ?? 'SON')
  const [recipient, setRecipient] = useState<Recipient | ''>(member?.recipientType ?? '')
  const name = member?.name ?? (ind ? `${ind.firstName} ${ind.lastName}` : '')
  const { m, error, setError } = useSave(
    () => {
      // Backend crashes (TypeError) on recipientType: null — leave it out when empty.
      const common = { groupId, role, ...(recipient ? { recipientType: recipient } : {}) }
      return member
        ? runAsyncMutation(EditIndividualInGroupMutation, { ...common, id: member.uuid, individualId: member.individualUuid }, t('groups.members.editLabel', { name }))
        : runAsyncMutation(AddIndividualToGroupMutation, { ...common, individualId: toUuid(ind!.uuid ?? ind!.id) }, t('groups.members.addLabel', { name }))
    },
    ['groups', 'group', 'groupMembers'], t('groups.members.saved', { name }), onClose,
  )
  const save = () => { if (!member && !ind) return setError(t('pep.forms.required')); setError(undefined); m.mutate() }
  return (
    <Dialog title={member ? t('groups.members.edit', { name: member.name }) : t('groups.members.add')} onClose={onClose}
      actions={<Actions onClose={onClose} busy={m.isPending} onSave={save} />}>
      <div className="grid gap-4">
        {!member && <IndividualPicker picked={ind} onPick={setInd} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field"><span>{t('fields.kinship')}</span>
            <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>{ROLES.map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}</Select>
          </label>
          <label className="field"><span>{t('fields.recipient')}</span>
            <Select value={recipient} onChange={(e) => setRecipient(e.target.value as Recipient | '')}>
              <option value="">—</option>
              {RECIPIENTS.map((r) => <option key={r} value={r}>{t(`recipient.${r}`)}</option>)}
            </Select>
          </label>
        </div>
        {role === 'HEAD' && member?.role !== 'HEAD' && <p className="text-[13px] text-ink-3">{t('groups.members.headSwap')}</p>}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </Dialog>
  )
}
