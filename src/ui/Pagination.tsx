import { useTranslation } from 'react-i18next'

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage(p: number): void }) {
  const { t, i18n } = useTranslation()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  const fmt = (n: number) => n.toLocaleString(i18n.language)
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px] text-muted" aria-label={t('common.pagination')}>
      <span>{t('common.showing', { from: fmt(from), to: fmt(to), total: fmt(total) })}</span>
      <div className="flex items-center gap-1">
        <button className="btn btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>{t('common.previous')}</button>
        <span className="px-2.5">{t('common.pageOf', { page: fmt(page), pages: fmt(pages) })}</span>
        <button className="btn btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>{t('common.next')}</button>
      </div>
    </nav>
  )
}
