import { useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { runAsyncMutation } from '../../api/asyncMutation'
import { useAuth } from '../../auth/AuthContext'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { Select } from '../../ui/Select'
import { Card } from '../../ui/layout'
import { formatDate } from '../../ui/format'
import { toast } from '../../ui/toast'
import { toUuid } from '../common/relayId'
import { CreateTicketAttachmentMutation, DeleteTicketAttachmentMutation, TicketAttachmentDocumentQuery, TicketAttachmentsQuery, TicketAttachmentTypesQuery } from './queries'

/** The backend keeps the file as base64 in GraphQL, so keep uploads small. */
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024

const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',')[1] ?? '')
  r.onerror = () => reject(r.error)
  r.readAsDataURL(file)
})

export function AttachmentsCard({ ticketUuid, code }: { ticketUuid: string; code: string }) {
  const { t, i18n } = useTranslation()
  const { can } = useAuth()
  const qc = useQueryClient()
  const canAdd = can('ticketCreate') && can('ticketUpdate'), canDelete = can('ticketUpdate')
  const list = useQuery({ queryKey: ['ticketAttachments', ticketUuid], queryFn: () => gqlRequest(TicketAttachmentsQuery, { ticket: ticketUuid }) })
  const rows = (list.data?.tickets?.edges[0]?.node?.attachments.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ['ticketAttachments', ticketUuid] }), qc.invalidateQueries({ queryKey: ['ticket'] })])

  const download = async (id: string, fallback: string) => {
    try {
      const n = (await gqlRequest(TicketAttachmentDocumentQuery, { ticket: ticketUuid, id })).tickets?.edges[0]?.node?.attachments.edges[0]?.node
      if (!n?.document) { toast(t('grievances.attachments.noContent'), 'error'); return }
      const bin = Uint8Array.from(atob(n.document), (c) => c.charCodeAt(0))
      const url = URL.createObjectURL(new Blob([bin], { type: n.mime || 'application/octet-stream' }))
      const a = document.createElement('a')
      a.href = url; a.download = n.filename || fallback; document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) { toast(e instanceof Error ? e.message : String(e), 'error') }
  }
  const remove = async () => {
    if (!removing) return
    setBusy(true)
    try {
      await runAsyncMutation(DeleteTicketAttachmentMutation, { id: toUuid(removing.id) }, t('grievances.attachments.deleteLabel', { name: removing.name, code }))
      toast(t('grievances.attachments.deleted'))
      setRemoving(null); await refresh()
    } catch (e) { toast(e instanceof Error ? e.message : String(e), 'error') } finally { setBusy(false) }
  }

  return (
    <Card title={<span className="flex items-center justify-between gap-2">{t('grievances.attachments.title')}{canAdd && <button className="btn btn-sm" onClick={() => setAdding(true)}>{t('grievances.attachments.add')}</button>}</span>}>
      {list.isLoading ? <p className="text-sm text-muted">{t('common.loading')}</p> : rows.length === 0 ? <p className="text-sm text-muted">{t('grievances.attachments.empty')}</p> : (
        <ul className="flex flex-col divide-y divide-line-soft">
          {rows.map((a) => {
            const name = a.title || a.filename || '—'
            return (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{name}</p>
                  <p className="text-xs text-muted">{[a.predefinedType?.ticketAttachmentType, a.filename !== name ? a.filename : null, formatDate(a.date, i18n.language)].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {a.generalType === 'URL' && a.url
                    ? <a className="btn btn-sm" href={a.url} target="_blank" rel="noreferrer noopener">{t('grievances.attachments.open')}</a>
                    : <button className="btn btn-sm" onClick={() => void download(a.id, name)}>{t('grievances.attachments.download')}</button>}
                  {canDelete && <button className="btn btn-sm btn-danger" onClick={() => setRemoving({ id: a.id, name })}>{t('grievances.attachments.delete')}</button>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {adding && <AddAttachmentDialog ticketUuid={ticketUuid} code={code} onClose={() => setAdding(false)} onDone={refresh} />}
      {removing && <ConfirmDialog danger busy={busy} title={t('grievances.attachments.deleteTitle')} message={t('grievances.attachments.deleteConfirm', { name: removing.name })} confirmLabel={t('grievances.attachments.delete')} onConfirm={() => void remove()} onCancel={() => setRemoving(null)} />}
    </Card>
  )
}

function AddAttachmentDialog({ ticketUuid, code, onClose, onDone }: { ticketUuid: string; code: string; onClose(): void; onDone(): Promise<unknown> }) {
  const { t } = useTranslation()
  const types = useQuery({ queryKey: ['ticketAttachmentTypes'], staleTime: 600_000, queryFn: () => gqlRequest(TicketAttachmentTypesQuery) })
  const typeList = (types.data?.ticketAttachmentType?.edges ?? []).flatMap((e) => (e?.node && !e.node.validityTo ? [e.node] : []))
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [type, setType] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const tooBig = !!file && file.size > MAX_ATTACHMENT_BYTES
  const save = async () => {
    if (!file || !type || tooBig) return
    setBusy(true); setError(null)
    try {
      await runAsyncMutation(CreateTicketAttachmentMutation, {
        ticketUuid, generalType: 'FILE', predefinedType: type, title: title.trim() || file.name, filename: file.name,
        mime: file.type || 'application/octet-stream', date: new Date().toISOString().slice(0, 10), document: await toBase64(file),
      }, t('grievances.attachments.addLabel', { name: file.name, code }))
      toast(t('grievances.attachments.added'))
      await onDone(); onClose()
    } catch (e) { setError(e instanceof Error ? e.message : String(e)) } finally { setBusy(false) }
  }
  return (
    <Dialog title={t('grievances.attachments.add')} onClose={onClose}
      actions={<>
        <button className="btn" onClick={onClose}>{t('common.cancel')}</button>
        <button className="btn btn-primary" disabled={busy || !file || !type || tooBig} onClick={() => void save()}>{busy && <span className="spinner size-4" aria-hidden="true" />}{t('grievances.attachments.upload')}</button>
      </>}>
      <div className="flex flex-col gap-3">
        <label className="field">{t('grievances.attachments.file')} *
          <input ref={input} type="file" onChange={(e) => { const f = e.target.files?.[0] ?? null; setFile(f); if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, '')) }} />
          {tooBig && <span className="text-sm text-danger">{t('grievances.attachments.tooBig', { mb: MAX_ATTACHMENT_BYTES / 1024 / 1024 })}</span>}
        </label>
        <label className="field">{t('grievances.attachments.type')} *
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t('common.select')}</option>
            {typeList.map((o) => <option key={o.id} value={o.ticketAttachmentType}>{o.ticketAttachmentType}</option>)}
          </Select>
        </label>
        <label className="field">{t('grievances.attachments.name')}<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      </div>
    </Dialog>
  )
}
