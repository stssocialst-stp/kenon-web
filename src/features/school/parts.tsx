import { useEffect, useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAllNodes } from '../../api/fetchAll'
import { useTranslation } from 'react-i18next'
import { MutationFailedError, runAsyncMutation } from '../../api/asyncMutation'
import { ConfirmDialog } from '../../ui/Dialog'
import { toast } from '../../ui/toast'
import { cn } from '../../ui/cn'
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
export function Picker<T extends { id: string }>({ label, picked, onPick, term, setTerm, options, render, describe, error, required, disabled }: {
  label: string; picked: T | null; onPick(v: T | null): void; term: string; setTerm(v: string): void; options: T[]
  render(v: T): ReactNode; describe(v: T): ReactNode; error?: string; required?: boolean; disabled?: boolean
}) {
  const { t } = useTranslation()
  if (picked) return (
    <div className="field">
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-subtle px-4 py-3">
        <div className="text-sm">{describe(picked)}</div>
        {!disabled && <button type="button" className="btn btn-sm" onClick={() => { onPick(null); setTerm('') }}>{t('grievances.form.change')}</button>}
      </div>
    </div>
  )
  return (
    <div>
      <Field label={label} error={error} required={required} hint={t('school.pickHint')}>
        <input value={term} onChange={(e) => setTerm(e.target.value)} role="combobox" aria-expanded={options.length > 0} autoComplete="off" aria-invalid={!!error} />
      </Field>
      {options.length > 0 && (
        <ul role="listbox" className="mt-1 overflow-hidden rounded-md border border-line bg-white shadow-sm">
          {options.map((o) => (
            <li key={o.id} role="option" aria-selected={false}>
              <button type="button" className="w-full cursor-pointer border-0 bg-transparent px-3 py-2 text-left text-sm hover:bg-hover" onClick={() => onPick(o)}>{render(o)}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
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
