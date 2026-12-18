import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { gqlRequest } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { formatDate, formatDateTime } from '../../ui/format'
import { Spinner } from '../../ui/states'
import { toUuid } from '../common/relayId'
import { reporterLabel } from './mapping'
import { TicketAttachmentsQuery, TicketCommentsQuery, TicketDetailQuery } from './queries'

/** Printable grievance sheet / receipt, opened in its own tab without the app shell. */
export function GrievancePrintPage() {
  const { id: rawId = '' } = useParams()
  const id = toUuid(rawId)
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { can, user } = useAuth()
  const canComments = can('ticketCommentsView')
  const q = useQuery({ queryKey: ['ticket', id], queryFn: () => gqlRequest(TicketDetailQuery, { id }) })
  const comments = useQuery({ queryKey: ['ticketComments', id], enabled: canComments, queryFn: () => gqlRequest(TicketCommentsQuery, { ticket: id }) })
  const attachments = useQuery({ queryKey: ['ticketAttachments', id], queryFn: () => gqlRequest(TicketAttachmentsQuery, { ticket: id }) })
  const tk = q.data?.tickets?.edges[0]?.node
  const ready = !!tk && !(canComments && comments.isLoading) && !attachments.isLoading
  useEffect(() => {
    if (!ready) return
    document.title = `${t('grievances.print.title')} ${tk?.code ?? ''}`
    const h = setTimeout(() => window.print(), 300)
    return () => clearTimeout(h)
  }, [ready, tk?.code, t])

  if (q.isLoading) return <Spinner label={t('common.loading')} />
  if (!tk) return <p className="p-8">{t('grievances.notFound')}</p>
  const list = (comments.data?.comments?.edges ?? []).flatMap((e) => (e?.node ? [e.node] : [])).reverse()
  const files = (attachments.data?.tickets?.edges[0]?.node?.attachments.edges ?? []).flatMap((e) => (e?.node ? [e.node] : []))
  const row = (label: string, value: React.ReactNode) => <><dt className="font-semibold text-ink-2">{label}</dt><dd>{value || '—'}</dd></>
  const section = 'mt-6 break-inside-avoid'
  const h2 = 'mb-2 border-b border-line pb-1 text-base font-bold'

  return (
    <main className="mx-auto max-w-[820px] bg-white p-8 text-[13px] leading-relaxed text-ink print:p-0">
      <div className="mb-4 flex justify-end gap-2 print:hidden">
        <button className="btn" onClick={() => window.close()}>{t('common.close')}</button>
        <button className="btn btn-primary" onClick={() => window.print()}>{t('grievances.print.action')}</button>
      </div>
      <header className="flex items-start justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <p className="text-xs tracking-wide text-muted uppercase">{t('grievances.print.org')}</p>
          <h1 className="mt-1 text-xl font-bold">{t('grievances.print.title')}</h1>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg font-bold">{tk.code}</p>
          <p className="text-xs text-muted">{t('grievances.print.printedAt', { date: formatDateTime(new Date().toISOString(), lang), user: user?.username ?? '' })}</p>
        </div>
      </header>

      <section className={section}>
        <h2 className={h2}>{tk.title}</h2>
        <dl className="grid grid-cols-[170px_1fr] gap-x-4 gap-y-1">
          {row(t('fields.status'), t(`grievances.status.${tk.status}`))}
          {row(t('grievances.received'), formatDate(tk.dateCreated, lang))}
          {row(t('grievances.incidentDate'), tk.dateOfIncident && formatDate(tk.dateOfIncident, lang))}
          {row(t('grievances.dueDate'), tk.dueDate && formatDate(tk.dueDate, lang))}
          {row(t('grievances.category'), tk.category && (tk.category.parent ? `${tk.category.parent.nome} › ${tk.category.nome}` : tk.category.nome))}
          {row(t('grievances.channel'), tk.channel?.nome)}
          {row(t('grievances.priority'), tk.priority?.nome)}
          {tk.flags && row(t('grievances.flags'), tk.flags.nome)}
          {row(t('grievances.assignee'), tk.attendingStaff?.username)}
          {tk.involvesChildren && row(t('grievances.involvesChildren'), t('common.yes'))}
          {tk.functionalArea && row(t('grievances.functionalArea'), tk.functionalArea.name)}
          {tk.admissionDate && row(t('grievances.admitted'), `${formatDate(tk.admissionDate, lang)}${tk.admittedBy ? ` · ${tk.admittedBy.username}` : ''}`)}
          {tk.rejectionReason && row(t('grievances.rejectReason'), tk.rejectionReason)}
          {tk.resolutionDate && row(t('grievances.resolutionDate'), `${formatDate(tk.resolutionDate, lang)}${tk.resolvedBy ? ` · ${tk.resolvedBy.username}` : ''}`)}
          {(tk.involvedParties?.edges.length ?? 0) > 0 && row(t('grievances.involvedParties'), tk.involvedParties!.edges.flatMap((e) => (e?.node ? [e.node.nome] : [])).join(', '))}
        </dl>
      </section>

      <section className={section}>
        <h2 className={h2}>{t('grievances.reporter')}</h2>
        <dl className="grid grid-cols-[170px_1fr] gap-x-4 gap-y-1">
          {row(t('grievances.form.reporterName'), reporterLabel(tk, t('grievances.anonymous')))}
          {!tk.isAnonymous && <>
            {tk.reporterNia && row('NIA', tk.reporterNia)}
            {row(t('grievances.form.idNumber'), tk.reporterIdNumber)}
            {tk.reporterGender && row(t('grievances.form.gender'), t(`grievances.form.${tk.reporterGender === 'F' ? 'female' : 'male'}`))}
            {tk.reporterDob && row(t('grievances.form.dob'), formatDate(String(tk.reporterDob), lang))}
            {row(t('grievances.form.district'), tk.reporterDistrict?.name)}
            {row(t('grievances.form.locality'), tk.reporterLocality)}
            {row(t('grievances.form.phone'), tk.reporterPhone)}
            {tk.reporterOtherContact && row(t('grievances.form.otherContact'), tk.reporterOtherContact)}
          </>}
        </dl>
      </section>

      <section className={section}>
        <h2 className={h2}>{t('grievances.description')}</h2>
        <p className="whitespace-pre-line">{tk.description || '—'}</p>
        {tk.resolutionAgreements && <p className="mt-3 whitespace-pre-line"><b>{t('grievances.resolution')}:</b> {tk.resolutionAgreements}</p>}
      </section>

      {files.length > 0 && (
        <section className={section}>
          <h2 className={h2}>{t('grievances.attachments.title')}</h2>
          <ul className="list-disc pl-5">{files.map((a) => <li key={a.id}>{a.title || a.filename}{a.predefinedType && ` (${a.predefinedType.ticketAttachmentType})`}</li>)}</ul>
        </section>
      )}

      {canComments && (
        <section className={section}>
          <h2 className={h2}>{t('grievances.followUp')}</h2>
          {list.length === 0 ? <p className="text-muted">{t('grievances.print.noComments')}</p> : (
            <ol className="flex flex-col gap-2">
              {list.map((c) => (
                <li key={c.id} className="break-inside-avoid">
                  <p className="text-xs text-muted">{[c.commenterFirstName, c.commenterLastName].filter(Boolean).join(' ') || c.userCreated?.username} · {formatDateTime(c.dateCreated, lang)}</p>
                  <p className="whitespace-pre-line">{c.comment}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <footer className="mt-12 grid grid-cols-2 gap-12 break-inside-avoid text-center text-xs">
        <div className="border-t border-ink pt-1">{t('grievances.print.signReporter')}</div>
        <div className="border-t border-ink pt-1">{t('grievances.print.signStaff')}</div>
      </footer>
    </main>
  )
}
