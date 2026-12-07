import { useTranslation } from 'react-i18next'
import { useJournal, type JournalStatus } from '../api/journal'
import { Icon } from '../ui/icons'
import { EmptyState } from '../ui/states'
import { formatDateTime } from '../ui/format'

const badge: Record<JournalStatus, string> = { pending: 'badge-warn', success: 'badge-ok', error: 'badge-danger', timeout: 'badge-neutral' }

export function JournalDrawer({ onClose }: { onClose(): void }) {
  const { t, i18n } = useTranslation()
  const entries = useJournal()
  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-[min(420px,100vw)] flex-col border-l border-line bg-white shadow-[-10px_0_30px_rgba(0,0,0,.08)]" aria-label={t('journal.title')}>
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-base font-bold">{t('journal.title')}</h2>
        <button className="icon-btn" onClick={onClose} aria-label={t('common.close')}><Icon name="close" /></button>
      </div>
      <div className="overflow-y-auto px-5 pt-2 pb-5">
        {entries.length === 0 ? (
          <EmptyState icon="clock" title={t('journal.empty')}>{t('journal.emptyHint')}</EmptyState>
        ) : (
          <ol className="m-0 list-none p-0">
            {entries.map((e) => (
              <li key={e.clientMutationId} className="flex flex-col gap-1 border-b border-line-soft py-3">
                <div className="flex justify-between gap-2">
                  <strong className="text-sm">{e.label}</strong>
                  <span className={`badge ${badge[e.status]} inline-flex items-center gap-1`}>
                    {e.status === 'pending' && <span className="spinner size-2.5 border" />}
                    {t(`journal.status.${e.status}`)}
                  </span>
                </div>
                <span className="text-xs text-muted-2">{formatDateTime(new Date(e.startedAt).toISOString(), i18n.language)}</span>
                {e.error && <span className="text-[13px] text-danger">{e.error}</span>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  )
}
