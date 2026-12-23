import { useTranslation } from 'react-i18next'
import { AnswersView } from './ToolFormParts'

type Exec = { praticasPositivas?: unknown; outrasPraticasPositivas?: string | null; desafiosTransmissao?: unknown; outrosDesafios?: string | null; autoAvaliacaoPontosFortes?: unknown; autoAvaliacaoPontosAtencao?: unknown; avaliacaoMetodologia?: unknown }
type Sup = { praticasPositivasEstrategias?: unknown; desafiosTransmissao?: unknown; autoAvaliacaoPontosFortes?: unknown; autoAvaliacaoPontosAtencao?: unknown; metodologiaPassos?: unknown }

/** Every answer stored by the execution form (Ferramenta 3). */
export function ExecutionAnswers({ e }: { e: Exec }) {
  const { t } = useTranslation()
  return (
    <div>
      <AnswersView title={t('pep.tools.q.practices')} raw={e.praticasPositivas} extra={e.outrasPraticasPositivas} />
      <AnswersView title={t('pep.tools.q.challenges')} raw={e.desafiosTransmissao} extra={e.outrosDesafios} />
      <AnswersView title={t('pep.tools.q.strengths')} raw={e.autoAvaliacaoPontosFortes} />
      <AnswersView title={t('pep.tools.q.attention')} raw={e.autoAvaliacaoPontosAtencao} />
      <AnswersView title={t('pep.tools.q.method')} raw={e.avaliacaoMetodologia} />
    </div>
  )
}

/** Every answer stored by the supervision form (Ferramenta 4). */
export function SupervisionAnswers({ v }: { v: Sup }) {
  const { t } = useTranslation()
  return (
    <div>
      <AnswersView title={t('pep.tools.q.practices')} raw={v.praticasPositivasEstrategias} />
      <AnswersView title={t('pep.tools.q.challenges')} raw={v.desafiosTransmissao} />
      <AnswersView title={t('pep.tools.q.supStrengths')} raw={v.autoAvaliacaoPontosFortes} />
      <AnswersView title={t('pep.tools.q.supAttention')} raw={v.autoAvaliacaoPontosAtencao} />
      <AnswersView title={t('pep.tools.q.supMethod')} raw={v.metodologiaPassos} />
    </div>
  )
}
