import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from './Dialog'
import { ViewOnly } from './viewOnly'

/** Read-only details of one record, as label/value pairs. */
export function ViewDialog({ title, items, onClose, footer, extra }: { title: string; items: [string, ReactNode][]; onClose(): void; footer?: ReactNode; extra?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <ViewOnly><Dialog title={title} onClose={onClose} actions={<>{footer}<button type="button" className="btn" onClick={onClose}>{t('common.close')}</button></>}>
      <dl className="grid gap-x-8 gap-y-5 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([k, v]) => (
          <div key={k}><dt className="text-[13px] font-semibold tracking-wide text-muted uppercase">{k}</dt><dd className="mt-1 whitespace-pre-line text-ink">{v === null || v === undefined || v === '' ? '—' : v}</dd></div>
        ))}
      </dl>
      {extra}
    </Dialog></ViewOnly>
  )
}

