import { useId, useRef, useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from './icons'

const size = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

/** Drop zone + chosen-file card. Click or drag a file; after picking, shows name, size and Trocar/Remover. */
export function FileInput({ label, required, accept, hint, file, onChange, error }: {
  label: string; required?: boolean; accept?: string; hint?: string; file: File | null; onChange(f: File | null): void; error?: string
}) {
  const { t } = useTranslation()
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const pick = (f: File | null | undefined) => { onChange(f ?? null); if (ref.current) ref.current.value = '' }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]) }
  const ext = file?.name.split('.').pop()?.toUpperCase()
  return (
    <div className="field">
      <label htmlFor={id}>{label}{required && ' *'}</label>
      <input ref={ref} id={id} type="file" accept={accept} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      {file ? (
        <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${error ? 'border-danger bg-danger-soft' : 'border-primary/40 bg-primary-soft'}`}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-white text-[11px] font-bold text-primary">{ext && ext.length <= 4 ? ext : <Icon name="check" />}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-ink" title={file.name}>{file.name}</div>
            <div className="text-[13px] text-muted">{size(file.size)}</div>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => ref.current?.click()}>{t('fileInput.change')}</button>
          <button type="button" className="btn btn-sm" aria-label={t('fileInput.remove')} title={t('fileInput.remove')} onClick={() => pick(null)}><Icon name="close" size={16} /></button>
        </div>
      ) : (
        <button type="button" onClick={() => ref.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}
          className={`flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${over ? 'border-primary bg-primary-soft' : 'border-line bg-surface-2 hover:border-primary hover:bg-primary-soft'}`}>
          <Icon name="upload" size={24} className="text-primary" />
          <span className="font-semibold text-ink">{t('fileInput.pick')}</span>
          <span className="text-[13px] text-muted">{hint ?? t('fileInput.drag')}</span>
        </button>
      )}
      {error && <span className="text-sm text-danger">{error}</span>}
    </div>
  )
}
