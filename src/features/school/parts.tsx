import { useEffect, useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAllNodes } from '../../api/fetchAll'
import { useTranslation } from 'react-i18next'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { cn } from '../../ui/cn'
import { ComboBox } from '../../ui/Select'
import { DeleteAlunoMutation, DeleteModuloEducacionalMutation, SchoolLookupsQuery } from './queries'

export const SEXOS = ['M', 'F', 'I'] as const
export const ESCOLARIDADES = ['EP1', 'EP2', 'ESG1', 'ESG2', 'ENSINO_SUPERIOR', 'OUTRO'] as const

export function useDebounced(value: string, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const h = setTimeout(() => setV(value.trim()), ms); return () => clearTimeout(h) }, [value, ms])
  return v
}

export function Field({ label, error, hint, required, className, children }: { label: string; error?: string; hint?: ReactNode; required?: boolean; className?: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <label className={cn('field', className)}>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {children}
      {error ? <span className="field-error">{t(error)}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

/** Search box with a results list; shows the picked item with a "change" button. */
export function Picker<T extends { id: string }>({ label, picked, onPick, setTerm, options, render, describe, error, required, disabled, loading }: {
  label: string; picked: T | null; onPick(v: T | null): void; term: string; setTerm(v: string): void; options: T[]
  render(v: T): ReactNode; describe(v: T): ReactNode; error?: string; required?: boolean; disabled?: boolean; loading?: boolean
}) {
  const { t } = useTranslation()
  if (picked) return (
    <div className="field">
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-subtle px-4 py-3">
        <div className="text-[15px]">{describe(picked)}</div>
        {!disabled && <button type="button" className="btn btn-sm" onClick={() => { onPick(null); setTerm('') }}>{t('grievances.form.change')}</button>}
      </div>
    </div>
  )
  // Server-side search: what is typed goes to the API (via setTerm); results are listed as returned.
  return (
    <Field label={label} error={error} required={required} hint={t('school.pickHint')}>
      <ComboBox items={options.map((o) => ({ value: o.id, label: o.id, content: render(o) }))} value="" onSearch={setTerm} loading={loading}
        onChange={(v) => { const o = options.find((x) => x.id === v); if (o) onPick(o) }} placeholder={t('common.typeToSearch', { n: 2 })} aria-invalid={!!error} disabled={disabled} />
    </Field>
  )
}

/** Delete with confirmation, for a student or an attendance record. */
export function useDeleteSchoolRecord(kind: 'aluno' | 'modulo', onDone?: () => void) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [target, setTarget] = useState<{ id: string; name: string } | null>(null)
  const m = useMutation({
    mutationFn: (id: string) => kind === 'aluno'
      ? runAsyncMutation(DeleteAlunoMutation, { id }, t('school.delete.label.aluno', { name: target?.name }))
      : runAsyncMutation(DeleteModuloEducacionalMutation, { id }, t('school.delete.label.modulo', { name: target?.name })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: kind === 'aluno' ? ['alunos'] : ['schoolModules'] })
      toast(t(`school.delete.done.${kind}`), 'ok')
      setTarget(null)
      onDone?.()
    },
    onError: (e) => toast(e instanceof MutationFailedError && e.details.length ? e.details.join(' ') : (e as Error).message, 'error'),
  })
  const dialog = target && (
    <ConfirmDialog title={t(`school.delete.title.${kind}`)} message={t(`school.delete.message.${kind}`, { name: target.name })} confirmLabel={t('school.delete.confirm')} danger busy={m.isPending}
      onConfirm={() => m.mutate(target.id)} onCancel={() => setTarget(null)} />
  )
  return { ask: (id: string, name: string) => setTarget({ id, name }), dialog }
}

/** Every active school, loaded 100 at a time (the server caps `first` at 100). Shares its cache with the settings list. */
export function useSchools() {
  const q = useQuery({ queryKey: ['schoolLookups'], queryFn: () => fetchAllNodes(SchoolLookupsQuery, {}, (r) => r.escolas), staleTime: 300_000 })
  return q.data?.nodes ?? []
}
