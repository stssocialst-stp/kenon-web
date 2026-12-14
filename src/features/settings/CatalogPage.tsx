import { Select } from '../../ui/Select'
import type { ReactNode } from 'react'
import { useViewOnly } from '../../ui/viewOnly'
import { ViewDialog } from '../../ui/ViewDialog'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import type { TypedDocumentString } from '../../gql/graphql'
import { gqlRequest } from '../../api/client'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { useBreadcrumbs } from '../../layout/breadcrumbs'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { EmptyState, ErrorState, SkeletonRows } from '../../ui/states'
import { toast } from '../../ui/toast'
import { Page, PageHeader } from '../../ui/layout'
import { ResultsCard, SearchField } from '../common/ListParts'
import { toUuid } from '../common/relayId'
import * as Q from './catalogQueries'
import { useAuth } from '../../auth/AuthContext'
import type { RightName as Right } from '../../auth/rights'

type Item = { id: string; uuid: string; codigo: string; nome: string; ativo: boolean; descricao?: string | null; ordem?: number | null; duracaoSemanas?: number | null; parent?: { id: string } | null }
type Doc = TypedDocumentString<unknown, { input: unknown }>
type Conf = { list: TypedDocumentString<unknown, {}>; field: string; create: Doc; update: Doc; del: Doc; extra: ('descricao' | 'ordem' | 'duracaoSemanas')[]; lookups: string[]; right: Right; delRight?: Right; relay?: boolean }

const d = (x: unknown) => x as Doc
const CONF = {
  referralTypes: { right: 'referralTypes', list: Q.ReferralTypesCatalogQuery, field: 'tiposEncaminhamento', create: d(Q.CreateTipoEncaminhamentoMutation), update: d(Q.UpdateTipoEncaminhamentoMutation), del: d(Q.DeleteTipoEncaminhamentoMutation), extra: ['descricao'], lookups: ['pepLookups'] },
  ticketFlags: { right: 'ticketUpdate', delRight: 'ticketDelete', relay: true, list: Q.TicketFlagsCatalogQuery, field: 'ticketFlags', create: d(Q.CreateTicketFlagMutation), update: d(Q.UpdateTicketFlagMutation), del: d(Q.DeleteTicketFlagMutation), extra: ['descricao'], lookups: ['ticketLookups'] },
  ticketCategories: { right: 'ticketUpdate', delRight: 'ticketDelete', relay: true, list: Q.TicketCategoriesCatalogQuery, field: 'ticketCategories', create: d(Q.CreateTicketCategoryMutation), update: d(Q.UpdateTicketCategoryMutation), del: d(Q.DeleteTicketCategoryMutation), extra: ['descricao'], lookups: ['ticketLookups'] },
  ticketInvolvedParties: { right: 'ticketUpdate', delRight: 'ticketDelete', relay: true, list: Q.TicketInvolvedPartiesCatalogQuery, field: 'ticketInvolvedParties', create: d(Q.CreateTicketInvolvedPartyMutation), update: d(Q.UpdateTicketInvolvedPartyMutation), del: d(Q.DeleteTicketInvolvedPartyMutation), extra: ['descricao'], lookups: ['involvedParties'] },
  ticketChannels: { right: 'ticketUpdate', delRight: 'ticketDelete', relay: true, list: Q.TicketChannelsCatalogQuery, field: 'ticketChannels', create: d(Q.CreateTicketChannelMutation), update: d(Q.UpdateTicketChannelMutation), del: d(Q.DeleteTicketChannelMutation), extra: ['descricao'], lookups: ['ticketLookups'] },
  ticketPriorities: { right: 'ticketUpdate', delRight: 'ticketDelete', relay: true, list: Q.TicketPrioritiesCatalogQuery, field: 'ticketPriorities', create: d(Q.CreateTicketPriorityMutation), update: d(Q.UpdateTicketPriorityMutation), del: d(Q.DeleteTicketPriorityMutation), extra: ['ordem'], lookups: ['ticketLookups'] },
  pepModules: { right: 'pepModules', list: Q.PepModulesCatalogQuery, field: 'modulosPep', create: d(Q.CreateModuloPepMutation), update: d(Q.UpdateModuloPepMutation), del: d(Q.DeleteModuloPepMutation), extra: ['descricao', 'ordem', 'duracaoSemanas'], lookups: ['pepLookups'] },
} as unknown as Record<string, Conf>
export const CATALOG_KINDS = Object.keys(CONF)

const errText = (e: unknown) => (e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message)

export function CatalogPage({ kind }: { kind: string }) {
  const c = CONF[kind]
  const { t } = useTranslation()
  const qc = useQueryClient()
  const title = t(`settings.item.${kind}`)
  useBreadcrumbs([{ label: t('nav.settings'), to: '/settings' }, { label: title }])
  const { can } = useAuth()
  const canEdit = can(c.right)
  const canDelete = can(c.delRight ?? c.right)
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<Item | 'new' | null>(null)
  const [viewing, setViewing] = useState<Item | null>(null)
  const [deleting, setDeleting] = useState<Item | null>(null)
  const list = useQuery({ queryKey: ['catalog', kind], queryFn: () => gqlRequest(c.list, {}) })
  const conn = (list.data as Record<string, { edges: ({ node: Item | null } | null)[] } | null> | undefined)?.[c.field]
  const rows = (conn?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const needle = q.trim().toLocaleLowerCase()
  const shown = needle ? rows.filter((r) => `${r.codigo} ${r.nome}`.toLocaleLowerCase().includes(needle)) : rows
  const refresh = () => Promise.all([['catalog', kind], ...c.lookups.map((k) => [k])].map((k) => qc.invalidateQueries({ queryKey: k })))
  const input = (r: Item, over: Partial<Item> = {}) => {
    const v = { ...r, ...over }
    const rid = (x: string) => (c.relay ? x : toUuid(x))
    return { id: rid(v.id), codigo: v.codigo, nome: v.nome, ativo: v.ativo, ...Object.fromEntries(c.extra.map((k) => [k, v[k] ?? null])), ...(kind === 'ticketCategories' ? { parentId: v.parent?.id ? rid(v.parent.id) : null } : {}) }
  }
  const toggle = useMutation({
    mutationFn: (r: Item) => runAsyncMutation(c.update, input(r, { ativo: !r.ativo }), `${title}: ${r.nome}`),
    onSuccess: async (_x, r) => { await refresh(); toast(t(r.ativo ? 'settings.cat.deactivated' : 'settings.cat.activated', { name: r.nome }), 'ok') },
    onError: (e) => toast(errText(e), 'error'),
  })
  const del = useMutation({
    mutationFn: (r: Item) => runAsyncMutation(c.del, { id: c.relay ? r.id : toUuid(r.id) }, `${title}: ${r.nome}`),
    onSuccess: async (_x, r) => { await refresh(); toast(t('settings.cat.deleted', { name: r.nome }), 'ok'); setDeleting(null) },
    onError: (e) => { toast(errText(e), 'error'); setDeleting(null) },
  })

  return (
    <Page>
      <PageHeader eyebrow={<Link to="/settings">{t('nav.settings')}</Link>} title={title} subtitle={canEdit ? t('settings.cat.subtitle') : t('settings.readOnly')}
        actions={canEdit && <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>{t('settings.cat.new')}</button>} />
      <div className="mt-4 max-w-md"><SearchField value={q} onChange={setQ} placeholder={t('settings.listSearch')} /></div>
      {list.isError && <div className="mt-4"><ErrorState error={list.error} onRetry={() => void list.refetch()} /></div>}
      <div className="mt-4">
        <ResultsCard total={shown.length} label={t('settings.countLabel', { count: shown.length })} fetching={list.isFetching && !list.isLoading}
          footer={!list.isLoading && shown.length === 0 && !list.isError && <EmptyState icon="settings" title={t('common.noResults')}>{t('common.noResultsHint')}</EmptyState>}>
          <table className="table">
            <thead><tr><th>{t('settings.col.code')}</th><th>{t('settings.col.name')}</th><th>{t('fields.status')}</th><th /></tr></thead>
            <tbody>
              {list.isLoading && <SkeletonRows cols={4} />}
              {shown.map((r) => (
                <tr key={r.id} className={r.ativo ? undefined : 'text-ink-3'}>
                  <td className="font-mono text-[13px]">{r.codigo}</td>
                  <td className="font-semibold">{r.nome}</td>
                  <td><span className={`badge ${r.ativo ? 'badge-ok' : 'badge-neutral'}`}>{t(r.ativo ? 'settings.active' : 'settings.cat.inactive')}</span></td>
                  <td className="whitespace-nowrap text-right">
                    <button type="button" className="btn btn-sm" onClick={() => setViewing(r)}>{t('common.viewShort')}</button>{' '}
                    {canEdit && <><button type="button" className="btn btn-sm" onClick={() => setEditing(r)}>{t('pep.forms.edit')}</button>{' '}
                    <button type="button" className="btn btn-sm" disabled={toggle.isPending} onClick={() => toggle.mutate(r)}>{t(r.ativo ? 'settings.cat.deactivate' : 'settings.cat.activate')}</button>{' '}</>}
                    {canDelete && <button type="button" className="btn btn-sm btn-danger" onClick={() => setDeleting(r)}>{t('settings.cat.delete')}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResultsCard>
      </div>
      {viewing && <ViewDialog title={viewing.nome} onClose={() => setViewing(null)} items={[
        [t('settings.col.code'), viewing.codigo], [t('settings.col.name'), viewing.nome],
        ...c.extra.map((k): [string, ReactNode] => [t(`settings.cat.f.${k}`), viewing[k]]),
        [t('fields.status'), t(viewing.ativo ? 'settings.active' : 'settings.cat.inactive')],
      ]} />}
      {editing && <CatalogDialog conf={c} title={title} nextOrder={rows.reduce((m, r) => Math.max(m, r.ordem ?? 0), 0) + 1} row={editing === 'new' ? undefined : editing} toInput={input} onSaved={refresh} onClose={() => setEditing(null)} parents={kind === 'ticketCategories' ? rows.filter((r) => !r.parent) : undefined} />}
      {deleting && <ConfirmDialog danger title={t('settings.cat.deleteTitle', { name: deleting.nome })} message={t('settings.cat.deleteMsg')} confirmLabel={t('settings.cat.delete')} busy={del.isPending} onConfirm={() => del.mutate(deleting)} onCancel={() => setDeleting(null)} />}
    </Page>
  )
}

function CatalogDialog({ conf, title, nextOrder, row, toInput, onSaved, onClose, parents }: { conf: Conf; title: string; nextOrder: number; row?: Item; toInput(r: Item): Record<string, unknown>; onSaved(): Promise<unknown>; onClose(): void; parents?: Item[] }) {
  const { t } = useTranslation()
  const ro = useViewOnly()
  const [f, setF] = useState<Item>(row ?? { id: '', uuid: '', codigo: '', nome: '', ativo: true, descricao: '', ordem: conf.extra.includes('ordem') ? nextOrder : null, duracaoSemanas: null })
  const [error, setError] = useState<string>()
  const set = <K extends keyof Item>(k: K, v: Item[K]) => setF((s) => ({ ...s, [k]: v }))
  const m = useMutation({
    mutationFn: () => {
      const inp = toInput({ ...f, codigo: f.codigo.trim(), nome: f.nome.trim(), descricao: f.descricao?.trim() || null })
      if (!row) delete inp.id
      return runAsyncMutation(row ? conf.update : conf.create, inp, `${title}: ${f.nome.trim()}`)
    },
    onSuccess: async () => { await onSaved(); toast(t('settings.cat.saved', { name: f.nome.trim() }), 'ok'); onClose() },
    onError: (e) => setError(errText(e)),
  })
  const save = () => { if (!f.codigo.trim() || !f.nome.trim() || (conf.extra.includes('ordem') && f.ordem == null)) return setError(t('pep.forms.required')); setError(undefined); m.mutate() }
  const num = (v: string) => (v === '' ? null : Math.trunc(Number(v)))
  return (
    <Dialog title={row ? `${title}: ${row.nome}` : `${title}: ${t('settings.cat.new')}`} onClose={onClose}
      actions={ro ? <button type="button" className="btn" onClick={onClose}>{t('common.close')}</button> : <>
        <button type="button" className="btn" onClick={onClose}>{t('school.cancelBtn')}</button>
        <button type="button" className="btn btn-primary" disabled={m.isPending} onClick={save}>{m.isPending ? t('school.saving') : t('pep.forms.save')}</button>
      </>}>
      <fieldset disabled={ro} className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2">
        <label className="field"><span>{t('settings.col.code')} *</span><input value={f.codigo} onChange={(e) => set('codigo', e.target.value)} /></label>
        <label className="field"><span>{t('settings.col.name')} *</span><input value={f.nome} onChange={(e) => set('nome', e.target.value)} /></label>
        {conf.extra.includes('ordem') && <label className="field"><span>{t('settings.cat.f.ordem')}</span><input type="number" min={0} value={f.ordem ?? ''} onChange={(e) => set('ordem', num(e.target.value))} /></label>}
        {conf.extra.includes('duracaoSemanas') && <label className="field"><span>{t('settings.cat.f.duracaoSemanas')}</span><input type="number" min={0} value={f.duracaoSemanas ?? ''} onChange={(e) => set('duracaoSemanas', num(e.target.value))} /></label>}
        {parents && <label className="field sm:col-span-2"><span>{t('settings.cat.f.parent')}</span><Select value={f.parent?.id ?? ''} onChange={(e) => set('parent', e.target.value ? { id: e.target.value } : null)}><option value="">{t('settings.cat.f.noParent')}</option>{parents.filter((p) => p.id !== row?.id).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</Select></label>}
        {conf.extra.includes('descricao') && <label className="field sm:col-span-2"><span>{t('settings.cat.f.descricao')}</span><textarea rows={3} value={f.descricao ?? ''} onChange={(e) => set('descricao', e.target.value)} /></label>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.ativo} onChange={(e) => set('ativo', e.target.checked)} /> {t('settings.active')}</label>
      </fieldset>
      {error && <p className="field-error" role="alert">{error}</p>}
    </Dialog>
  )
}
