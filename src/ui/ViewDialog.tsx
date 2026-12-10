import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from './Dialog'

/** Read-only details of one record, as label/value pairs. */
export function ViewDialog({ title, items, onClose, footer }: { title: string; items: [string, ReactNode][]; onClose(): void; footer?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <Dialog title={title} onClose={onClose} actions={<>{footer}<button type="button" className="btn" onClick={onClose}>{t('common.close')}</button></>}>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {items.map(([k, v]) => (
          <div key={k}><dt className="text-[13px] text-muted">{k}</dt><dd className="mt-0.5 whitespace-pre-line">{v === null || v === undefined || v === '' ? '—' : v}</dd></div>
        ))}
      </dl>
    </Dialog>
  )
}

