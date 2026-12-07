import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { ageFrom } from '../../ui/format'
import { SkeletonRows } from '../../ui/states'
import { readIndividual } from '../individuals/mapping'
import { GroupMembersQuery } from '../individuals/queries'

const ROLE_ORDER = ['HEAD', 'SPOUSE']

export function MembersTable({ groupId, highlight }: { groupId: string; highlight?: string }) {
  const { t } = useTranslation()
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
          </tr>
        </thead>
        <tbody>
          {q.isLoading && <SkeletonRows cols={6} rows={3} />}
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
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
