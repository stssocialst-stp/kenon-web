import { Select } from '../../ui/Select'
import { useTranslation } from 'react-i18next'

/** JSONString fields of the PEP+ bimonthly reports, in the shapes the backend seeds (pep_plus 0013_seed_test_data). */
export const parseList = <T,>(v: unknown): T[] => {
  if (Array.isArray(v)) return v as T[]
  if (typeof v !== 'string' || !v) return []
  try { const x = JSON.parse(v); return Array.isArray(x) ? x : [] } catch { return [] }
}

export type TecnicoRow = { tecnicoFormador: string; sessoesExecutadas: number; sessoesPerdidas: number; modulos: string; familiasPresentes: number; familiasMigraram: number; naoCompareceram2Sessoes: number; naoCompareceram1Sessao: number }
export type EncRow = { tipo: string; quantidade: number }
export type AvaliacaoRow = { idDoTecnico: string; pontosPositivos: string; pontosAprimorar: string }
export type PassoRow = { passo: string; nota: number | null }
export type ModuloRow = { modulo: string; description: string; confirmacao: boolean }
export type Agenda = Record<(typeof AGENDA_KEYS)[number], boolean>

export const TEC_NUMS = ['sessoesExecutadas', 'sessoesPerdidas', 'familiasPresentes', 'familiasMigraram', 'naoCompareceram2Sessoes', 'naoCompareceram1Sessao'] as const
export const emptyTecnico = (): TecnicoRow => ({ tecnicoFormador: '', modulos: '', sessoesExecutadas: 0, sessoesPerdidas: 0, familiasPresentes: 0, familiasMigraram: 0, naoCompareceram2Sessoes: 0, naoCompareceram1Sessao: 0 })
export const PASSOS = [
  'a. Acolhida e apresentação dos cuidadores', 'b. Acolheu a presença dos cuidadores', 'c. Reviu os compromissos do mês passado', 'd. Fez a discussão com a imagem preparada no guia',
  'e. Compartilhou as mensagens chave', 'f. Facilitou a prática de acordo com o guia', 'g. Fez a reflexão de acordo com o guia', 'h. Pediu os compromissos aos cuidadores', 'i. Informou sobre a próxima sessão',
]
export const AGENDA_KEYS = ['aberturaEBoasVindas', 'relatoDesafiosSolucoes', 'compartilhamentoOportunidades', 'apreciacaoRelatorios', 'definicaoAcoesEncaminhamentos', 'encerramentoProximaReuniao'] as const
export const emptyAgenda = (): Agenda => Object.fromEntries(AGENDA_KEYS.map((k) => [k, false])) as Agenda

const n = (v: string) => Math.max(0, Math.trunc(Number(v) || 0))

function Section({ title, children, onAdd }: { title: string; children: React.ReactNode; onAdd?(): void }) {
  const { t } = useTranslation()
  return (
    <fieldset className="sm:col-span-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {children}
      {onAdd && <button type="button" className="btn btn-sm mt-2" onClick={onAdd}>{t('pep.json.add')}</button>}
    </fieldset>
  )
}

export function TecnicosEditor({ rows, onChange }: { rows: TecnicoRow[]; onChange(r: TecnicoRow[]): void }) {
  const { t } = useTranslation()
  const set = (i: number, patch: Partial<TecnicoRow>) => onChange(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)))
  return (
    <Section title={t('pep.json.tecnicos')} onAdd={() => onChange([...rows, emptyTecnico()])}>
      {rows.length === 0 && <p className="text-[13px] text-ink-3">{t('pep.json.none')}</p>}
      {rows.map((r, i) => (
        <div key={i} className="mb-2 grid gap-2 border-b border-line-soft pb-2 sm:grid-cols-4">
          <label className="field sm:col-span-2"><span>{t('pep.json.f.tecnicoFormador')}</span><input value={r.tecnicoFormador} onChange={(e) => set(i, { tecnicoFormador: e.target.value })} /></label>
          <label className="field"><span>{t('pep.json.f.modulos')}</span><input value={r.modulos} placeholder="M1, M2" onChange={(e) => set(i, { modulos: e.target.value })} /></label>
          <div className="flex items-end justify-end"><button type="button" className="btn btn-sm btn-danger" onClick={() => onChange(rows.filter((_, k) => k !== i))}>{t('pep.json.remove')}</button></div>
          {TEC_NUMS.map((k) => (
            <label key={k} className="field"><span>{t(`pep.json.f.${k}`)}</span><input type="number" min={0} value={r[k]} onChange={(e) => set(i, { [k]: n(e.target.value) })} /></label>
          ))}
        </div>
      ))}
    </Section>
  )
}

export function EncaminhamentosEditor({ rows, types, onChange }: { rows: EncRow[]; types: string[]; onChange(r: EncRow[]): void }) {
  const { t } = useTranslation()
  const set = (i: number, patch: Partial<EncRow>) => onChange(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)))
  const free = types.filter((x) => !rows.some((r) => r.tipo === x))
  return (
    <Section title={t('pep.json.encaminhamentos')} onAdd={free.length ? () => onChange([...rows, { tipo: free[0], quantidade: 0 }]) : undefined}>
      {rows.length === 0 && <p className="text-[13px] text-ink-3">{t('pep.json.none')}</p>}
      {rows.map((r, i) => (
        <div key={i} className="mb-2 grid grid-cols-[1fr_120px_auto] items-end gap-2">
          <label className="field"><span>{t('pep.referrals.type')}</span>
            <Select value={r.tipo} onChange={(e) => set(i, { tipo: e.target.value })}>{[r.tipo, ...free].map((x) => <option key={x} value={x}>{x}</option>)}</Select>
          </label>
          <label className="field"><span>{t('pep.json.f.quantidade')}</span><input type="number" min={0} value={r.quantidade} onChange={(e) => set(i, { quantidade: n(e.target.value) })} /></label>
          <button type="button" className="btn btn-sm btn-danger" onClick={() => onChange(rows.filter((_, k) => k !== i))}>{t('pep.json.remove')}</button>
        </div>
      ))}
    </Section>
  )
}

export function UserChecklist({ title, users, value, onChange }: { title: string; users: { uuid: string; label: string }[]; value: string[]; onChange(v: string[]): void }) {
  return (
    <Section title={title}>
      <div className="grid max-h-40 gap-1 overflow-y-auto sm:grid-cols-2">
        {users.map((u) => (
          <label key={u.uuid} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.includes(u.uuid)} onChange={() => onChange(value.includes(u.uuid) ? value.filter((x) => x !== u.uuid) : [...value, u.uuid])} /> {u.label}
          </label>
        ))}
      </div>
    </Section>
  )
}

export function AvaliacoesEditor({ rows, users, onChange }: { rows: AvaliacaoRow[]; users: { uuid: string; label: string }[]; onChange(r: AvaliacaoRow[]): void }) {
  const { t } = useTranslation()
  const set = (i: number, patch: Partial<AvaliacaoRow>) => onChange(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)))
  return (
    <Section title={t('pep.json.avaliacoes')} onAdd={() => onChange([...rows, { idDoTecnico: '', pontosPositivos: '', pontosAprimorar: '' }])}>
      {rows.length === 0 && <p className="text-[13px] text-ink-3">{t('pep.json.none')}</p>}
      {rows.map((r, i) => (
        <div key={i} className="mb-2 grid gap-2 border-b border-line-soft pb-2 sm:grid-cols-2">
          <label className="field"><span>{t('pep.json.f.tecnico')}</span>
            <Select value={r.idDoTecnico} onChange={(e) => set(i, { idDoTecnico: e.target.value })}>
              <option value="">{t('pep.forms.choose')}</option>
              {users.map((u) => <option key={u.uuid} value={u.uuid}>{u.label}</option>)}
            </Select>
          </label>
          <div className="flex items-end justify-end"><button type="button" className="btn btn-sm btn-danger" onClick={() => onChange(rows.filter((_, k) => k !== i))}>{t('pep.json.remove')}</button></div>
          <label className="field"><span>{t('pep.json.f.pontosPositivos')}</span><textarea rows={2} value={r.pontosPositivos} onChange={(e) => set(i, { pontosPositivos: e.target.value })} /></label>
          <label className="field"><span>{t('pep.json.f.pontosAprimorar')}</span><textarea rows={2} value={r.pontosAprimorar} onChange={(e) => set(i, { pontosAprimorar: e.target.value })} /></label>
        </div>
      ))}
    </Section>
  )
}

export function PassosEditor({ rows, onChange }: { rows: PassoRow[]; onChange(r: PassoRow[]): void }) {
  const { t } = useTranslation()
  return (
    <Section title={t('pep.json.passos')}>
      <div className="grid gap-1">
        {rows.map((r, i) => (
          <label key={r.passo} className="grid grid-cols-[1fr_90px] items-center gap-2 text-sm">
            <span>{r.passo}</span>
            <input type="number" min={0} max={10} aria-label={r.passo} value={r.nota ?? ''} onChange={(e) => onChange(rows.map((x, k) => (k === i ? { ...x, nota: e.target.value === '' ? null : Math.min(10, n(e.target.value)) } : x)))} />
          </label>
        ))}
      </div>
      <p className="mt-1 text-[13px] text-ink-3">{t('pep.json.notaHint')}</p>
    </Section>
  )
}

export function ModulosEditor({ rows, onChange }: { rows: ModuloRow[]; onChange(r: ModuloRow[]): void }) {
  const { t } = useTranslation()
  return (
    <Section title={t('pep.json.modulos')}>
      <div className="grid gap-1 sm:grid-cols-2">
        {rows.map((r, i) => (
          <label key={r.modulo} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={r.confirmacao} onChange={(e) => onChange(rows.map((x, k) => (k === i ? { ...x, confirmacao: e.target.checked } : x)))} /> {r.description}
          </label>
        ))}
      </div>
    </Section>
  )
}

export function AgendaEditor({ value, onChange }: { value: Agenda; onChange(v: Agenda): void }) {
  const { t } = useTranslation()
  return (
    <Section title={t('pep.json.agenda')}>
      <div className="grid gap-1 sm:grid-cols-2">
        {AGENDA_KEYS.map((k) => (
          <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={value[k]} onChange={(e) => onChange({ ...value, [k]: e.target.checked })} /> {t(`pep.json.ag.${k}`)}</label>
        ))}
      </div>
    </Section>
  )
}
