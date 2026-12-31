/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type AdicionarFamiliasGrupoMutationInput = {
  agregadoIds: Array<string>;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  grupoFamiliarId: string;
  moverSeNoutroGrupo?: boolean | null | undefined;
  /** Extension data to be used by signals. Will not be pushed to mutation implementation. */
  mutationExtensions?: string | null | undefined;
};

export type AdmitTicketMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  functionalAreaId: string;
  id: string;
  involvesChildren?: boolean | null | undefined;
  mutationExtensions?: string | null | undefined;
  priorityId: string;
};

export type AlunoEscolaridadeActual =
  | 'ENSINO_SUPERIOR'
  | 'EP1'
  | 'EP2'
  | 'ESG1'
  | 'ESG2'
  | 'OUTRO';

export type AlunoSexo =
  | 'F'
  | 'I'
  | 'M';

export type ApproveContractMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type BeneficiaryStatus =
  | 'ACTIVE'
  | 'GRADUATED'
  | 'POTENTIAL'
  | 'SUSPENDED';

export type BeneficiaryStatusEnum =
  | 'ACTIVE'
  | 'GRADUATED'
  | 'POTENTIAL'
  | 'SUSPENDED';

export type BenefitConsumptionStatus =
  | 'ACCEPTED'
  | 'APPROVE_FOR_PAYMENT'
  | 'CREATED'
  | 'DUPLICATE'
  | 'PENDING_DELETION'
  | 'RECONCILED'
  | 'REJECTED';

export type BenefitPlanType =
  | 'GROUP'
  | 'INDIVIDUAL';

export type BenefitPlanTypeEnum =
  | 'GROUP'
  | 'INDIVIDUAL';

export type BillPaymentStatus =
  | 'A_0'
  | 'A_1'
  | 'A_2'
  | 'A_3';

export type BillStatus =
  | 'A_0'
  | 'A_1'
  | 'A_2'
  | 'A_3'
  | 'A_4'
  | 'A_5'
  | 'A_6'
  | 'A_7';

export type ChangeIndividualGroupMutationInput = {
  allowBeneficiaryGroup?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  individualId: string;
  mutationExtensions?: string | null | undefined;
  targetGroupId: string;
};

export type ChangePasswordMutationInput = {
  clientMutationId?: string | null | undefined;
  newPassword: string;
  oldPassword?: string | null | undefined;
  username?: string | null | undefined;
};

export type ClasseDisciplinaLimiteInput = {
  disciplinaId: string | number;
  quantidadeFaltasAceitaveis?: number | null | undefined;
};

export type ClasseNivel =
  | 'EP1'
  | 'EP2'
  | 'ESG1'
  | 'ESG2'
  | 'OUTRO';

export type CloseBenefitPlanMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type ClosePayrollMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids: Array<unknown>;
  mutationExtensions?: string | null | undefined;
};

export type CounterContractMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type CreateAlunoMutationInput = {
  ativo?: boolean | null | undefined;
  classeId?: string | null | undefined;
  classeQueFrequentaId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dadosEscolaresCorrectos?: boolean | null | undefined;
  distritoId?: string | null | undefined;
  dob?: string | null | undefined;
  escolaId?: string | null | undefined;
  escolaridadeActual?: string | null | undefined;
  firstName?: string | null | undefined;
  idMembroCrianca?: string | null | undefined;
  individualId?: string | null | undefined;
  lastName?: string | null | undefined;
  localidadeId?: string | null | undefined;
  meioResidencia?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nomeEncarregado?: string | null | undefined;
  pontoReferencia?: string | null | undefined;
  sexo?: string | null | undefined;
};

export type CreateBeneficiaryMutationInput = {
  benefitPlanId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  individualId?: string | null | undefined;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  status: BeneficiaryStatusEnum;
};

export type CreateBenefitPlanMutationInput = {
  beneficiaryDataSchema?: string | null | undefined;
  ceilingPerBeneficiary?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  dateValidFrom: string;
  dateValidTo: string;
  description?: string | null | undefined;
  institution?: string | null | undefined;
  jsonExt?: string | null | undefined;
  maxBeneficiaries?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  name: string;
  type: BenefitPlanTypeEnum;
};

export type CreateBillPaymentMutationInput = {
  amountPayed?: string | null | undefined;
  amountReceived?: string | null | undefined;
  billId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codeExt?: string | null | undefined;
  codeReceipt?: string | null | undefined;
  codeTp?: string | null | undefined;
  datePayment?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  fees?: string | null | undefined;
  jsonExt?: string | null | undefined;
  label?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  paymentOrigin?: string | null | undefined;
  status?: number | null | undefined;
};

export type CreateClasseMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  disciplinas?: Array<ClasseDisciplinaLimiteInput | null | undefined> | null | undefined;
  disciplinasIds?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
  nivel?: string | null | undefined;
  nome: string;
  ordem?: number | null | undefined;
};

export type CreateCommentMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  comment: string;
  commenterId?: string | null | undefined;
  commenterType?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  ticketId: string;
};

export type CreateContractMutationInput = {
  amendment?: number | null | undefined;
  amountDue?: string | null | undefined;
  amountNotified?: string | null | undefined;
  amountRectified?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  dateApproved?: string | null | undefined;
  datePaymentDue?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  paymentReference?: string | null | undefined;
  policyHolderId?: string | null | undefined;
};

export type CreateCoordenacaoDistritalMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  coordenadorId: string;
  distritoId: string;
  mutationExtensions?: string | null | undefined;
  observacoes?: string | null | undefined;
  tecnicoAdministrativoId?: string | null | undefined;
  tecnicosOperacionaisIds?: Array<string | null | undefined> | null | undefined;
};

export type CreateDisciplinaMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  faixaFaltasAceitaveis?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nivel: string;
  nome: string;
  quantidadeFaltasAceitaveis?: number | null | undefined;
};

export type CreateEncaminhamentoMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigoEncaminhamento: string;
  descricao: string;
  familiaId: string;
  mutationExtensions?: string | null | undefined;
  nomeFamilia: string;
  observacoes?: string | null | undefined;
  sessaoId: string;
  status?: string | null | undefined;
  tecnicoResponsavelId?: string | null | undefined;
  tipoEncaminhamentoId?: string | null | undefined;
};

export type CreateEscolaMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo?: string | null | undefined;
  distritoId?: string | null | undefined;
  localidadeId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nivel?: string | null | undefined;
  nome: string;
};

export type CreateExecucaoSessaoMutationInput = {
  autoAvaliacaoPontosAtencao?: string | null | undefined;
  autoAvaliacaoPontosFortes?: string | null | undefined;
  avaliacaoMetodologia?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  desafiosTransmissao?: string | null | undefined;
  formadorId: string;
  localidadeId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  necessitaEncaminhamento?: boolean | null | undefined;
  numeroCuidadores?: string | null | undefined;
  observacoes?: string | null | undefined;
  outrasPraticasPositivas?: string | null | undefined;
  outrosDesafios?: string | null | undefined;
  praticasPositivas?: string | null | undefined;
  sessaoId: string;
  supervisorId?: string | null | undefined;
};

export type CreateGroupBeneficiaryMutationInput = {
  benefitPlanId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  groupId?: string | null | undefined;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  status: BeneficiaryStatusEnum;
};

export type CreateGroupIndividualInputTypeInputObjectType = {
  groupId?: string | null | undefined;
  individualId: string;
  recipientType?: RecipientType | null | undefined;
  role?: Role | null | undefined;
};

export type CreateGroupIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  groupId?: string | null | undefined;
  individualId: string;
  mutationExtensions?: string | null | undefined;
  recipientType?: RecipientType | null | undefined;
  role?: Role | null | undefined;
};

export type CreateGroupMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  individualsData?: Array<CreateGroupIndividualInputTypeInputObjectType | null | undefined> | null | undefined;
  locationId?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type CreateGrupoFamiliarMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  distritoId: string;
  localidadeId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
  numeroFamilias?: number | null | undefined;
};

export type CreateIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dob: string;
  firstName: string;
  jsonExt?: string | null | undefined;
  lastName: string;
  locationId?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  nib?: string | null | undefined;
};

export type CreateInvoicePaymentMutationInput = {
  amountPayed?: string | null | undefined;
  amountReceived?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codeExt?: string | null | undefined;
  codeReceipt?: string | null | undefined;
  codeTp?: string | null | undefined;
  datePayment?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  fees?: string | null | undefined;
  invoiceId?: string | null | undefined;
  jsonExt?: string | null | undefined;
  label?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  paymentOrigin?: string | null | undefined;
  status?: number | null | undefined;
};

export type CreateLocationMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: unknown;
  families?: number | null | undefined;
  femalePopulation?: number | null | undefined;
  id?: number | null | undefined;
  malePopulation?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  name: string;
  otherPopulation?: number | null | undefined;
  parentUuid?: string | null | undefined;
  type: string;
  uuid?: string | null | undefined;
};

export type CreateModuloEducacionalMutationInput = {
  alunoId?: string | null | undefined;
  anoRegisto?: number | null | undefined;
  classeId?: string | null | undefined;
  classeQueFrequentaId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dadosEscolarCorrectos?: boolean | null | undefined;
  dadosEscolaresCorrectos?: boolean | null | undefined;
  dataNascimento?: string | null | undefined;
  disciplinasAvancadas?: Array<DisciplinaFaltasInput | null | undefined> | null | undefined;
  disciplinasBasicas?: Array<DisciplinaFaltasInput | null | undefined> | null | undefined;
  disciplinasIds?: Array<string | null | undefined> | null | undefined;
  escolaActualId?: string | null | undefined;
  escolaId?: string | null | undefined;
  escolaridadeActual?: string | null | undefined;
  idDaCrianca?: string | null | undefined;
  idMembroCrianca?: string | null | undefined;
  idade?: number | null | undefined;
  informacoesLocalizacao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
  nomeEncarregado?: string | null | undefined;
  observacoes?: string | null | undefined;
  sexo?: string | null | undefined;
};

export type CreateModuloPepMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  duracaoSemanas?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
  ordem?: number | null | undefined;
};

export type CreatePaymentCycleMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  endDate: string;
  mutationExtensions?: string | null | undefined;
  startDate: string;
  status: PaymentCycleEnum;
};

export type CreatePaymentPlanMutationInput = {
  benefitPlanId: string;
  benefitPlanType?: string | null | undefined;
  calculation: string;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  id?: string | null | undefined;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  name: string;
  periodicity: number;
};

export type CreatePaymentPointMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  locationId: number;
  mutationExtensions?: string | null | undefined;
  name: string;
  ppmId: string;
};

export type CreatePayrollMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  fromFailedInvoicesPayrollId?: string | null | undefined;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  name: string;
  paymentCycleId?: string | null | undefined;
  paymentDate?: string | null | undefined;
  paymentMethod: string;
  paymentPlanId: string;
  paymentPointId?: string | null | undefined;
  status: PayrollStatusEnum;
};

export type CreatePresencaSessaoMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigoEncaminhamento?: string | null | undefined;
  estado?: string | null | undefined;
  familiaId: string;
  grupoId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nomeFamilia?: string | null | undefined;
  observacoes?: string | null | undefined;
  sessaoId: string;
  tipoEncaminhamentoId?: string | null | undefined;
};

export type CreateRelatorioDistritalMutationInput = {
  ano: number;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  coordenadorDistritalId?: string | null | undefined;
  dadosEncaminhamentos?: string | null | undefined;
  dadosTecnicos?: string | null | undefined;
  distritoId: string;
  mediaFamiliaEsperada?: number | null | undefined;
  mediaFamiliaPresente?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  numeroFamiliasAtendidas?: number | null | undefined;
  numeroFamiliasEsperadas?: number | null | undefined;
  numeroFamiliasMigraram?: number | null | undefined;
  numeroFamiliasPresentes?: number | null | undefined;
  numeroLocalidadesAtendidas?: number | null | undefined;
  numeroSessoesConduzidas?: number | null | undefined;
  numeroSessoesEsperadas?: number | null | undefined;
  numeroSessoesPerdidas?: number | null | undefined;
  numeroTecnicosFormadores?: number | null | undefined;
  observacoes?: string | null | undefined;
  percentualFamilias?: number | null | undefined;
  percentualSessoes?: number | null | undefined;
  periodo: string;
  tecnicoAdministrativoId?: string | null | undefined;
};

export type CreateRelatorioSupervisaoMutationInput = {
  ano: number;
  avaliacoesTecnicos?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  distritoId: string;
  modulosDificuldade?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  numeroSessoes: number;
  numeroTecnicosFormadores: number;
  observacoes?: string | null | undefined;
  periodo: string;
  sessoesPep?: string | null | undefined;
  supervisores?: string | null | undefined;
};

export type CreateRoleMutationInput = {
  altLanguage?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id?: number | null | undefined;
  isBlocked: boolean;
  isSystem: boolean;
  mutationExtensions?: string | null | undefined;
  name: string;
  rightsId?: Array<number | null | undefined> | null | undefined;
  systemRoleId?: number | null | undefined;
  uuid?: string | null | undefined;
};

export type CreateRoteiroReuniaoMutationInput = {
  apreciacaoRelatorios?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  coordenadorNacionalId: string;
  dataProximaReuniao?: string | null | undefined;
  dataReuniao: string;
  horario: unknown;
  mutationExtensions?: string | null | undefined;
  oportunidadesMelhoria?: string | null | undefined;
  participantes?: string | null | undefined;
  participantesManuais?: string | null | undefined;
  planoAcao?: string | null | undefined;
  principaisDesafios?: string | null | undefined;
  proximaReuniao?: string | null | undefined;
  resumoDaAgenda?: string | null | undefined;
};

export type CreateSessaoPepMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigoSessao: string;
  coordenadorDistritalId: string;
  dataPlanejamento: string;
  dataSessao: string;
  diaSemana: string;
  distritoId: string;
  feedbackDocumentacao: string;
  grupoFamiliaId: string;
  horaSessao: unknown;
  mesModuloAnterior?: string | null | undefined;
  moduloId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  numeroFamilias: number;
  observacoes?: string | null | undefined;
  status?: string | null | undefined;
  tecnicoSocialId?: string | null | undefined;
  tecnicosFormadoresIds?: Array<string | null | undefined> | null | undefined;
  temSupervisao?: boolean | null | undefined;
  tempoDeslocamento?: number | null | undefined;
  zona: string;
};

export type CreateSupervisaoSessaoMutationInput = {
  autoAvaliacaoPontosAtencao?: string | null | undefined;
  autoAvaliacaoPontosFortes?: string | null | undefined;
  avaliacaoExecucaoMetodologia?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  compromissoFormador?: string | null | undefined;
  dataModuloAnterior?: string | null | undefined;
  dataSupervisao: string;
  desafiosTransmissao?: string | null | undefined;
  feedbackDesafios?: string | null | undefined;
  feedbackPontosFortes?: string | null | undefined;
  formadorId: string;
  grupoId?: string | null | undefined;
  identificadorGrupo: string;
  localidadeId?: string | null | undefined;
  metodologiaPassos?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  necessitaEncaminhamento?: boolean | null | undefined;
  numeroParticipantes?: string | null | undefined;
  observacoes?: string | null | undefined;
  praticasPositivasEstrategias?: string | null | undefined;
  sessaoId: string;
  supervisorId: string;
};

export type CreateTaskGroupMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  completionPolicy: TaskGroupCompletionPolicyEnum;
  mutationExtensions?: string | null | undefined;
  taskSources?: Array<string | null | undefined> | null | undefined;
  userIds?: Array<string | null | undefined> | null | undefined;
};

export type CreateTicketAttachmentMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  date?: string | null | undefined;
  document?: string | null | undefined;
  filename?: string | null | undefined;
  generalType?: string | null | undefined;
  id?: string | null | undefined;
  mime?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  predefinedType?: string | null | undefined;
  ticketUuid?: string | null | undefined;
  title?: string | null | undefined;
  type?: string | null | undefined;
  url?: string | null | undefined;
};

export type CreateTicketAttachmentTypeMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  isAutogenerated?: boolean | null | undefined;
  mutationExtensions?: string | null | undefined;
  ticketAttachmentType: string;
  ticketGeneralType?: string | null | undefined;
};

export type CreateTicketCategoryMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
  parentId?: string | null | undefined;
};

export type CreateTicketChannelMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type CreateTicketFlagMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type CreateTicketInvolvedPartyMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type CreateTicketMutationInput = {
  attachments?: Array<TicketAttachmentInputType | null | undefined> | null | undefined;
  attendingStaffId?: string | null | undefined;
  categoryId?: string | null | undefined;
  channelId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateOfIncident?: string | null | undefined;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  flagsId?: string | null | undefined;
  involvesChildren?: boolean | null | undefined;
  isAnonymous?: boolean | null | undefined;
  key?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  priorityId?: string | null | undefined;
  reporterDistrictId?: string | null | undefined;
  reporterDob?: string | null | undefined;
  reporterGender?: string | null | undefined;
  reporterId?: string | null | undefined;
  reporterIdNumber?: string | null | undefined;
  reporterInfo?: string | null | undefined;
  reporterLocality?: string | null | undefined;
  reporterName?: string | null | undefined;
  reporterOtherContact?: string | null | undefined;
  reporterPhone?: string | null | undefined;
  reporterType?: string | null | undefined;
  resolution?: string | null | undefined;
  status?: TicketStatusEnum | null | undefined;
  title?: string | null | undefined;
};

export type CreateTicketPriorityMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  mutationExtensions?: string | null | undefined;
  nome: string;
  ordem?: number | null | undefined;
};

export type CreateTipoEncaminhamentoMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type CreateUserMutationInput = {
  address?: string | null | undefined;
  birthDate?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  districts?: Array<number | null | undefined> | null | undefined;
  email?: string | null | undefined;
  healthFacilityId?: number | null | undefined;
  language: string;
  lastName: string;
  locationId?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  otherNames: string;
  password?: string | null | undefined;
  phone?: string | null | undefined;
  phoneCommunication?: boolean | null | undefined;
  roles?: Array<number | null | undefined> | null | undefined;
  substitutionOfficerId?: number | null | undefined;
  userId?: string | null | undefined;
  userTypes: Array<unknown>;
  username: string;
  uuid?: string | null | undefined;
  villageIds?: Array<number | null | undefined> | null | undefined;
  worksTo?: string | null | undefined;
};

export type CsvReconciliationUploadStatus =
  | 'FAIL'
  | 'IN_PROGRESS'
  | 'PARTIAL_SUCCESS'
  | 'SUCCESS'
  | 'TRIGGERED'
  | 'WAITING_FOR_VERIFICATION';

export type DeleteAlunoMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteBenefitPlanMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteBillMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  uuids?: Array<string | null | undefined> | null | undefined;
};

export type DeleteClasseMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteContractMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  uuids?: Array<string | null | undefined> | null | undefined;
};

export type DeleteCoordenacaoDistritalMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteDisciplinaMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteEscolaMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteGroupIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteGroupMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteGrupoFamiliarMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteInvoiceMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  uuids?: Array<string | null | undefined> | null | undefined;
};

export type DeleteLocationMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  newParentUuid?: string | null | undefined;
  uuid?: string | null | undefined;
};

export type DeleteModuloEducacionalMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteModuloPepMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeletePaymentPlanMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  uuids?: Array<string | null | undefined> | null | undefined;
};

export type DeletePaymentPointMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids: Array<unknown>;
  mutationExtensions?: string | null | undefined;
};

export type DeletePayrollMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids: Array<unknown>;
  mutationExtensions?: string | null | undefined;
};

export type DeleteRoleMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  uuids?: Array<string | null | undefined> | null | undefined;
};

export type DeleteSessaoPepMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTaskGroupMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketAttachmentMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketAttachmentTypeMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketCategoryMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketChannelMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketFlagMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketInvolvedPartyMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTicketPriorityMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteTipoEncaminhamentoMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type DeleteUserMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  uuids?: Array<string | null | undefined> | null | undefined;
};

export type DisciplinaFaltasInput = {
  disciplinaId: string | number;
  numeroDeFaltas?: number | null | undefined;
  trimestre?: number | null | undefined;
};

export type DisciplinaNivel =
  | 'AVANCADA'
  | 'BASICA';

export type DuplicateRoleMutationInput = {
  altLanguage?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  isBlocked: boolean;
  isSystem: boolean;
  mutationExtensions?: string | null | undefined;
  name: string;
  rightsId?: Array<number | null | undefined> | null | undefined;
  uuid: string;
};

export type EtlServiceMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nameOfService: string;
};

export type EncaminhamentoSessaoStatus =
  | 'CANC'
  | 'CONC'
  | 'PEND'
  | 'PROC';

export type EscolaNivel =
  | 'EP1'
  | 'EP2'
  | 'ESG1'
  | 'ESG2'
  | 'OUTRO';

export type ExecucaoSessaoNumeroCuidadores =
  | 'A_0'
  | 'A_1_5'
  | 'A_6_10'
  | 'A_15_';

export type GroupBeneficiaryStatus =
  | 'ACTIVE'
  | 'GRADUATED'
  | 'POTENTIAL'
  | 'SUSPENDED';

export type GroupIndividualRecipientType =
  | 'PRIMARY'
  | 'SECONDARY';

export type GroupIndividualRole =
  | 'BROTHER'
  | 'DAUGHTER'
  | 'FATHER'
  | 'GRANDDAUGHTER'
  | 'GRANDFATHER'
  | 'GRANDMOTHER'
  | 'GRANDSON'
  | 'HEAD'
  | 'MOTHER'
  | 'NOT_RELATED'
  | 'OTHER_RELATIVE'
  | 'SISTER'
  | 'SON'
  | 'SPOUSE';

export type IndividualDataSourceUploadStatus =
  | 'FAIL'
  | 'IN_PROGRESS'
  | 'PARTIAL_SUCCESS'
  | 'PENDING'
  | 'SUCCESS'
  | 'TRIGGERED'
  | 'WAITING_FOR_VERIFICATION';

export type InvoicePaymentStatus =
  | 'A_0'
  | 'A_1'
  | 'A_2'
  | 'A_3';

export type InvoiceStatus =
  | 'A_0'
  | 'A_1'
  | 'A_2'
  | 'A_3'
  | 'A_4'
  | 'A_5'
  | 'A_6'
  | 'A_7';

export type MakePaymentForPayrollMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids: Array<unknown>;
  mutationExtensions?: string | null | undefined;
};

export type ModuloEducacionalAproveitamentoPrimeiroTrimestre =
  | 'A_0'
  | 'A_1'
  | 'A_2'
  | 'A_3'
  | 'A_4'
  | 'A_5'
  | 'A_6'
  | 'A_7'
  | 'A_8'
  | 'A_9'
  | 'A_10'
  | '_10';

export type ModuloEducacionalDisciplinaTipo =
  | 'AVANCADA'
  | 'BASICA';

export type ModuloEducacionalEscolaridadeActual =
  | 'ENSINO_SUPERIOR'
  | 'EP1'
  | 'EP2'
  | 'ESG1'
  | 'ESG2'
  | 'OUTRO';

export type ModuloEducacionalFaixaDeFaltas =
  | 'HIGH'
  | 'LOW'
  | 'MEDIUM';

export type ModuloEducacionalSexo =
  | 'F'
  | 'I'
  | 'M';

export type PaymentCycleEnum =
  | 'ACTIVE'
  | 'PENDING'
  | 'SUSPENDED';

export type PaymentCycleStatus =
  | 'ACTIVE'
  | 'PENDING'
  | 'SUSPENDED';

export type PaymentInvoiceReconciliationStatus =
  | 'A_0'
  | 'A_1'
  | 'A_2'
  | 'A_3';

export type PayrollStatus =
  | 'APPROVE_FOR_PAYMENT'
  | 'PENDING_APPROVAL'
  | 'RECONCILED'
  | 'REJECTED';

export type PayrollStatusEnum =
  | 'APPROVE_FOR_PAYMENT'
  | 'PENDING_APPROVAL'
  | 'RECONCILED'
  | 'REJECTED';

export type PresencaItemInput = {
  codigoEncaminhamento?: string | null | undefined;
  estado: string;
  familiaId: string;
  nomeFamilia?: string | null | undefined;
  observacoes?: string | null | undefined;
  tipoEncaminhamentoId?: string | null | undefined;
};

export type PresencaSessaoEstado =
  | 'ENCA'
  | 'FALT'
  | 'MIGR'
  | 'PRES';

export type RecipientType =
  | 'PRIMARY'
  | 'SECONDARY';

export type RegistrarPresencasBatchMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigoSessao?: string | null | undefined;
  criarExecucao?: boolean | null | undefined;
  dataSessao?: string | null | undefined;
  distritoId?: string | null | undefined;
  formadorId?: string | null | undefined;
  grupoFamiliaId?: string | null | undefined;
  localidadeId?: string | null | undefined;
  mesModuloAnterior?: string | null | undefined;
  moduloId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  presencas: Array<PresencaItemInput>;
  sessaoId: string;
};

export type RejectPayrollMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids: Array<unknown>;
  mutationExtensions?: string | null | undefined;
};

export type RejectTicketMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  rejectionReason: string;
};

export type RelatorioDistritalBimestralPeriodo =
  | 'BIM1'
  | 'BIM2'
  | 'BIM3'
  | 'BIM4'
  | 'BIM5'
  | 'BIM6';

export type RelatorioSupervisaoBimestralPeriodo =
  | 'JAN_FEV'
  | 'JUL_AGO'
  | 'MAI_JUN'
  | 'MAR_ABR'
  | 'NOV_DEZ'
  | 'SET_OUT';

export type RemoverFamiliaGrupoMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dataSaida?: string | null | undefined;
  membroId: string;
  /** Extension data to be used by signals. Will not be pushed to mutation implementation. */
  mutationExtensions?: string | null | undefined;
  observacoes?: string | null | undefined;
};

export type ReopenTicketMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type ResetPasswordMutationInput = {
  clientMutationId?: string | null | undefined;
  username: string;
};

export type ResolveTaskMutationInput = {
  additionalData?: string | null | undefined;
  businessStatus: string;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type ResolveTicketMutationInput = {
  agreements: string;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  involvedPartyIds: Array<unknown>;
  mutationExtensions?: string | null | undefined;
  resolutionDate?: string | null | undefined;
};

export type Role =
  | 'BROTHER'
  | 'DAUGHTER'
  | 'FATHER'
  | 'GRANDDAUGHTER'
  | 'GRANDFATHER'
  | 'GRANDMOTHER'
  | 'GRANDSON'
  | 'HEAD'
  | 'MOTHER'
  | 'NOT_RELATED'
  | 'OTHER_RELATIVE'
  | 'SISTER'
  | 'SON'
  | 'SPOUSE';

export type SessaoPepDiaSemana =
  | 'DOM'
  | 'QUA'
  | 'QUI'
  | 'SAB'
  | 'SEG'
  | 'SEX'
  | 'TER';

export type SessaoPepStatus =
  | 'CANC'
  | 'EXEC'
  | 'PLAN';

export type SetPasswordMutationInput = {
  clientMutationId?: string | null | undefined;
  newPassword: string;
  token: string;
  username: string;
};

export type SubmitContractMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
};

export type SupervisaoSessaoNumeroParticipantes =
  | 'A_0'
  | 'A_1_5'
  | 'A_6_10'
  | 'A_15_';

export type TaskGroupCompletionPolicy =
  | 'ALL'
  | 'ANY'
  | 'N';

export type TaskGroupCompletionPolicyEnum =
  | 'ALL'
  | 'ANY'
  | 'N';

export type TaskStatus =
  | 'ACCEPTED'
  | 'COMPLETED'
  | 'FAILED'
  | 'RECEIVED';

export type TicketAttachmentGeneralType =
  | 'FILE'
  | 'URL';

export type TicketAttachmentInputType = {
  date?: string | null | undefined;
  document?: string | null | undefined;
  filename?: string | null | undefined;
  generalType?: string | null | undefined;
  id?: string | null | undefined;
  mime?: string | null | undefined;
  predefinedType?: string | null | undefined;
  title?: string | null | undefined;
  type?: string | null | undefined;
  url?: string | null | undefined;
};

export type TicketAttachmentTypeTicketGeneralType =
  | 'FILE'
  | 'URL';

export type TicketReporterGender =
  | 'F'
  | 'M';

export type TicketStatus =
  | 'CLOSED'
  | 'IN_PROGRESS'
  | 'OPEN'
  | 'RECEIVED'
  | 'REJECTED'
  | 'RESOLVED';

export type TicketStatusEnum =
  | 'CLOSED'
  | 'IN_PROGRESS'
  | 'OPEN'
  | 'RECEIVED'
  | 'REJECTED'
  | 'RESOLVED';

export type UndoDeleteIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  ids?: Array<string | null | undefined> | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type UpdateAlunoMutationInput = {
  ativo?: boolean | null | undefined;
  classeId?: string | null | undefined;
  classeQueFrequentaId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dadosEscolaresCorrectos?: boolean | null | undefined;
  distritoId?: string | null | undefined;
  escolaId?: string | null | undefined;
  escolaridadeActual?: string | null | undefined;
  id: string;
  idDaCrianca?: string | null | undefined;
  idMembroCrianca?: string | null | undefined;
  localidadeId?: string | null | undefined;
  meioResidencia?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nomeEncarregado?: string | null | undefined;
  pontoReferencia?: string | null | undefined;
  sexo?: string | null | undefined;
};

export type UpdateBeneficiaryMutationInput = {
  benefitPlanId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  id: string;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  status: BeneficiaryStatusEnum;
};

export type UpdateBenefitPlanMutationInput = {
  beneficiaryDataSchema?: string | null | undefined;
  ceilingPerBeneficiary?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  dateValidFrom: string;
  dateValidTo: string;
  description?: string | null | undefined;
  id: string;
  institution?: string | null | undefined;
  jsonExt?: string | null | undefined;
  maxBeneficiaries?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  name: string;
  type: BenefitPlanTypeEnum;
};

export type UpdateClasseMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo?: string | null | undefined;
  disciplinas?: Array<ClasseDisciplinaLimiteInput | null | undefined> | null | undefined;
  disciplinasIds?: Array<string | null | undefined> | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nivel?: string | null | undefined;
  nome?: string | null | undefined;
  ordem?: number | null | undefined;
};

export type UpdateContractMutationInput = {
  amendment?: number | null | undefined;
  amountDue?: string | null | undefined;
  amountNotified?: string | null | undefined;
  amountRectified?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code?: string | null | undefined;
  dateApproved?: string | null | undefined;
  datePaymentDue?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  id: string;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  paymentReference?: string | null | undefined;
  policyHolderId?: string | null | undefined;
};

export type UpdateCoordenacaoDistritalMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  coordenadorId?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  observacoes?: string | null | undefined;
  tecnicoAdministrativoId?: string | null | undefined;
  tecnicosOperacionaisIds?: Array<string | null | undefined> | null | undefined;
};

export type UpdateDisciplinaMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  faixaFaltasAceitaveis?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nivel?: string | null | undefined;
  nome?: string | null | undefined;
  quantidadeFaltasAceitaveis?: number | null | undefined;
};

export type UpdateEncaminhamentoMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  observacoes?: string | null | undefined;
  status?: string | null | undefined;
  tecnicoResponsavelId?: string | null | undefined;
  tipoEncaminhamentoId?: string | null | undefined;
};

export type UpdateEscolaMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo?: string | null | undefined;
  distritoId?: string | null | undefined;
  id: string;
  localidadeId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nivel?: string | null | undefined;
  nome?: string | null | undefined;
};

export type UpdateGroupBeneficiaryMutationInput = {
  benefitPlanId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  id: string;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  status: BeneficiaryStatusEnum;
};

export type UpdateGroupIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  groupId?: string | null | undefined;
  id: string;
  individualId: string;
  mutationExtensions?: string | null | undefined;
  recipientType?: RecipientType | null | undefined;
  role?: Role | null | undefined;
};

export type UpdateGroupMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code?: string | null | undefined;
  id: string;
  individualsData?: Array<CreateGroupIndividualInputTypeInputObjectType | null | undefined> | null | undefined;
  locationId?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
};

export type UpdateGrupoFamiliarMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo?: string | null | undefined;
  distritoId?: string | null | undefined;
  id: string;
  localidadeId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome?: string | null | undefined;
  numeroFamilias?: number | null | undefined;
};

export type UpdateIndividualMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dob: string;
  firstName: string;
  id: string;
  jsonExt?: string | null | undefined;
  lastName: string;
  locationId?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  nib?: string | null | undefined;
};

export type UpdateLocationMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: unknown;
  families?: number | null | undefined;
  femalePopulation?: number | null | undefined;
  id?: number | null | undefined;
  malePopulation?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  name: string;
  otherPopulation?: number | null | undefined;
  parentUuid?: string | null | undefined;
  type: string;
  uuid?: string | null | undefined;
};

export type UpdateModuloEducacionalMutationInput = {
  alunoId?: string | null | undefined;
  anoRegisto?: number | null | undefined;
  classeId?: string | null | undefined;
  classeQueFrequentaId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dadosEscolarCorrectos?: boolean | null | undefined;
  dadosEscolaresCorrectos?: boolean | null | undefined;
  dataNascimento?: string | null | undefined;
  disciplinasAvancadas?: Array<DisciplinaFaltasInput | null | undefined> | null | undefined;
  disciplinasBasicas?: Array<DisciplinaFaltasInput | null | undefined> | null | undefined;
  disciplinasIds?: Array<string | null | undefined> | null | undefined;
  escolaActualId?: string | null | undefined;
  escolaId?: string | null | undefined;
  escolaridadeActual?: string | null | undefined;
  id: string;
  idDaCrianca?: string | null | undefined;
  idMembroCrianca?: string | null | undefined;
  idade?: number | null | undefined;
  informacoesLocalizacao?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  nome?: string | null | undefined;
  nomeEncarregado?: string | null | undefined;
  observacoes?: string | null | undefined;
  sexo?: string | null | undefined;
};

export type UpdateModuloPepMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo?: string | null | undefined;
  descricao?: string | null | undefined;
  duracaoSemanas?: number | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome?: string | null | undefined;
  ordem?: number | null | undefined;
};

export type UpdateOpenSearchDashboardMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  name: string;
  synchDisabled: boolean;
  url: string;
};

export type UpdatePaymentCycleMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  endDate: string;
  id: string;
  mutationExtensions?: string | null | undefined;
  startDate: string;
  status: PaymentCycleEnum;
};

export type UpdatePaymentPlanMutationInput = {
  benefitPlanId: string;
  benefitPlanType?: string | null | undefined;
  calculation?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code?: string | null | undefined;
  dateValidFrom?: string | null | undefined;
  dateValidTo?: string | null | undefined;
  id: string;
  jsonExt?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  name?: string | null | undefined;
  periodicity?: number | null | undefined;
};

export type UpdatePaymentPointMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  locationId: number;
  mutationExtensions?: string | null | undefined;
  name: string;
  ppmId: string;
};

export type UpdatePayrollPaymentDateMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  paymentDate: string;
};

export type UpdateRelatorioDistritalMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dadosEncaminhamentos?: string | null | undefined;
  dadosTecnicos?: string | null | undefined;
  id: string;
  mediaFamiliaEsperada?: number | null | undefined;
  mediaFamiliaPresente?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  numeroFamiliasAtendidas?: number | null | undefined;
  numeroFamiliasEsperadas?: number | null | undefined;
  numeroFamiliasMigraram?: number | null | undefined;
  numeroFamiliasPresentes?: number | null | undefined;
  numeroLocalidadesAtendidas?: number | null | undefined;
  numeroSessoesConduzidas?: number | null | undefined;
  numeroSessoesEsperadas?: number | null | undefined;
  numeroSessoesPerdidas?: number | null | undefined;
  numeroTecnicosFormadores?: number | null | undefined;
  observacoes?: string | null | undefined;
  percentualFamilias?: number | null | undefined;
  percentualSessoes?: number | null | undefined;
};

export type UpdateRelatorioSupervisaoMutationInput = {
  ano?: number | null | undefined;
  avaliacoesTecnicos?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  distritoId?: string | null | undefined;
  id: string;
  modulosDificuldade?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  numeroSessoes?: number | null | undefined;
  numeroTecnicosFormadores?: number | null | undefined;
  observacoes?: string | null | undefined;
  periodo?: string | null | undefined;
  sessoesPep?: string | null | undefined;
  supervisores?: string | null | undefined;
};

export type UpdateRoleMutationInput = {
  altLanguage?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id?: number | null | undefined;
  isBlocked: boolean;
  isSystem: boolean;
  mutationExtensions?: string | null | undefined;
  name: string;
  rightsId?: Array<number | null | undefined> | null | undefined;
  systemRoleId?: number | null | undefined;
  uuid?: string | null | undefined;
};

export type UpdateRoteiroReuniaoMutationInput = {
  apreciacaoRelatorios?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  coordenadorNacionalId?: string | null | undefined;
  dataProximaReuniao?: string | null | undefined;
  dataReuniao?: string | null | undefined;
  horario?: unknown;
  id: string;
  mutationExtensions?: string | null | undefined;
  oportunidadesMelhoria?: string | null | undefined;
  participantes?: string | null | undefined;
  participantesManuais?: string | null | undefined;
  planoAcao?: string | null | undefined;
  principaisDesafios?: string | null | undefined;
  proximaReuniao?: string | null | undefined;
  resumoDaAgenda?: string | null | undefined;
};

export type UpdateSessaoPepMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  coordenadorDistritalId?: string | null | undefined;
  dataPlanejamento?: string | null | undefined;
  dataSessao?: string | null | undefined;
  diaSemana?: string | null | undefined;
  distritoId?: string | null | undefined;
  feedbackDocumentacao?: string | null | undefined;
  grupoFamiliaId?: string | null | undefined;
  horaSessao?: unknown;
  id: string;
  mesModuloAnterior?: string | null | undefined;
  moduloId?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  numeroFamilias?: number | null | undefined;
  observacoes?: string | null | undefined;
  status?: string | null | undefined;
  tecnicoSocialId?: string | null | undefined;
  tecnicosFormadoresIds?: Array<string | null | undefined> | null | undefined;
  temSupervisao?: boolean | null | undefined;
  tempoDeslocamento?: number | null | undefined;
  zona?: string | null | undefined;
};

export type UpdateTaskGroupMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  code: string;
  completionPolicy: TaskGroupCompletionPolicyEnum;
  id: string;
  mutationExtensions?: string | null | undefined;
  taskSources?: Array<string | null | undefined> | null | undefined;
  userIds?: Array<string | null | undefined> | null | undefined;
};

export type UpdateTicketAttachmentTypeMutationInput = {
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  id: string;
  isAutogenerated?: boolean | null | undefined;
  mutationExtensions?: string | null | undefined;
  ticketAttachmentType: string;
  ticketGeneralType?: string | null | undefined;
};

export type UpdateTicketCategoryMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome: string;
  parentId?: string | null | undefined;
};

export type UpdateTicketChannelMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type UpdateTicketFlagMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type UpdateTicketInvolvedPartyMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  descricao?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome: string;
};

export type UpdateTicketMutationInput = {
  attachments?: Array<TicketAttachmentInputType | null | undefined> | null | undefined;
  attendingStaffId?: string | null | undefined;
  categoryId?: string | null | undefined;
  channelId?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  dateOfIncident?: string | null | undefined;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  flagsId?: string | null | undefined;
  id: string;
  involvesChildren?: boolean | null | undefined;
  isAnonymous?: boolean | null | undefined;
  key?: string | null | undefined;
  mutationExtensions?: string | null | undefined;
  priorityId?: string | null | undefined;
  reporterDistrictId?: string | null | undefined;
  reporterDob?: string | null | undefined;
  reporterGender?: string | null | undefined;
  reporterId?: string | null | undefined;
  reporterIdNumber?: string | null | undefined;
  reporterInfo?: string | null | undefined;
  reporterLocality?: string | null | undefined;
  reporterName?: string | null | undefined;
  reporterOtherContact?: string | null | undefined;
  reporterPhone?: string | null | undefined;
  reporterType?: string | null | undefined;
  resolution?: string | null | undefined;
  status?: TicketStatusEnum | null | undefined;
  title?: string | null | undefined;
};

export type UpdateTicketPriorityMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo: string;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome: string;
  ordem?: number | null | undefined;
};

export type UpdateTipoEncaminhamentoMutationInput = {
  ativo?: boolean | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  codigo?: string | null | undefined;
  descricao?: string | null | undefined;
  id: string;
  mutationExtensions?: string | null | undefined;
  nome?: string | null | undefined;
};

export type UpdateUserMutationInput = {
  address?: string | null | undefined;
  birthDate?: string | null | undefined;
  clientMutationDetails?: Array<string | null | undefined> | null | undefined;
  clientMutationId?: string | null | undefined;
  clientMutationLabel?: string | null | undefined;
  districts?: Array<number | null | undefined> | null | undefined;
  email?: string | null | undefined;
  healthFacilityId?: number | null | undefined;
  language: string;
  lastName: string;
  locationId?: number | null | undefined;
  mutationExtensions?: string | null | undefined;
  otherNames: string;
  password?: string | null | undefined;
  phone?: string | null | undefined;
  phoneCommunication?: boolean | null | undefined;
  roles?: Array<number | null | undefined> | null | undefined;
  substitutionOfficerId?: number | null | undefined;
  userId?: string | null | undefined;
  userTypes: Array<unknown>;
  username: string;
  uuid?: string | null | undefined;
  villageIds?: Array<number | null | undefined> | null | undefined;
  worksTo?: string | null | undefined;
};

export type MutationLogStatusQueryVariables = Exact<{
  clientMutationId: string;
}>;


export type MutationLogStatusQuery = { mutationLogs: { edges: Array<{ node: { id: string, status: number | null, error: string | null, clientMutationId: string | null, clientMutationLabel: string | null, jsonExt: string | null } | null } | null> } | null };

export type TestDeleteMutationVariables = Exact<{
  input: DeleteIndividualMutationInput;
}>;


export type TestDeleteMutation = { deleteIndividual: { clientMutationId: string | null } | null };

export type RefreshSessionMutationVariables = Exact<{ [key: string]: never; }>;


export type RefreshSessionMutation = { refreshToken: { refreshExpiresIn: number } | null };

export type CsrfTokenMutationVariables = Exact<{ [key: string]: never; }>;


export type CsrfTokenMutation = { getCsrfToken: { csrfToken: string | null } | null };

export type LoginMutationVariables = Exact<{
  username: string;
  password: string;
}>;


export type LoginMutation = { tokenAuth: { refreshExpiresIn: number } | null };

export type LogoutMutationVariables = Exact<{ [key: string]: never; }>;


export type LogoutMutation = { deleteTokenCookie: { deleted: boolean } | null, deleteRefreshTokenCookie: { deleted: boolean } | null };

export type RequestPasswordResetMutationVariables = Exact<{
  input: ResetPasswordMutationInput;
}>;


export type RequestPasswordResetMutation = { resetPassword: { success: boolean | null, error: string | null } | null };

export type SetNewPasswordMutationVariables = Exact<{
  input: SetPasswordMutationInput;
}>;


export type SetNewPasswordMutation = { setPassword: { success: boolean | null, error: string | null } | null };

export type BenefitPlanListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: Array<string | null | undefined> | string | null | undefined;
  search?: string | null | undefined;
  type?: BenefitPlanType | null | undefined;
  validFromGte?: string | null | undefined;
  validFromLte?: string | null | undefined;
  validFromGt?: string | null | undefined;
  validToGte?: string | null | undefined;
  validToLte?: string | null | undefined;
  validToLt?: string | null | undefined;
}>;


export type BenefitPlanListQuery = { benefitPlan: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, code: string, name: string, type: BenefitPlanType, dateValidFrom: string, dateValidTo: string | null, maxBeneficiaries: number | null, institution: string | null, beneficiarySet: { totalCount: number | null }, groupbeneficiarySet: { totalCount: number | null } } | null } | null> } | null };

export type BenefitPlanCountsQueryVariables = Exact<{
  now?: string | null | undefined;
}>;


export type BenefitPlanCountsQuery = { active: { totalCount: number | null } | null, upcoming: { totalCount: number | null } | null, ended: { totalCount: number | null } | null, all: { totalCount: number | null } | null };

export type BenefitPlanDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type BenefitPlanDetailQuery = { benefitPlan: { edges: Array<{ node: { id: string, uuid: string | null, code: string, name: string, type: BenefitPlanType, dateValidFrom: string, dateValidTo: string | null, maxBeneficiaries: number | null, ceilingPerBeneficiary: string | null, institution: string | null, description: string | null, dateCreated: string | null, dateUpdated: string | null, hasPaymentPlans: boolean | null } | null } | null> } | null };

export type GroupBeneficiaryCountsQueryVariables = Exact<{
  plan: string | number;
}>;


export type GroupBeneficiaryCountsQuery = { all: { totalCount: number | null } | null, potential: { totalCount: number | null } | null, active: { totalCount: number | null } | null, graduated: { totalCount: number | null } | null, suspended: { totalCount: number | null } | null };

export type IndividualBeneficiaryCountsQueryVariables = Exact<{
  plan: string | number;
}>;


export type IndividualBeneficiaryCountsQuery = { all: { totalCount: number | null } | null, potential: { totalCount: number | null } | null, active: { totalCount: number | null } | null, graduated: { totalCount: number | null } | null, suspended: { totalCount: number | null } | null };

export type GroupBeneficiaryListQueryVariables = Exact<{
  plan: string | number;
  first?: number | null | undefined;
  offset?: number | null | undefined;
  status?: GroupBeneficiaryStatus | null | undefined;
  code?: string | null | undefined;
  parentLocation?: string | null | undefined;
  parentLocationLevel?: number | null | undefined;
}>;


export type GroupBeneficiaryListQuery = { groupBeneficiary: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, status: GroupBeneficiaryStatus, dateValidFrom: string, group: { id: string, uuid: string | null, code: string, location: { id: string, name: string | null, type: string, parent: { id: string, name: string | null, type: string } | null } | null, head: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, sexo: string | null, vulgo: string | null, numDocId: string | null, jsonExt: string } | null } } | null } | null> } | null };

export type IndividualBeneficiaryListQueryVariables = Exact<{
  plan: string | number;
  first?: number | null | undefined;
  offset?: number | null | undefined;
  status?: BeneficiaryStatus | null | undefined;
  lastName?: string | null | undefined;
  parentLocation?: string | null | undefined;
  parentLocationLevel?: number | null | undefined;
}>;


export type IndividualBeneficiaryListQuery = { beneficiary: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, status: BeneficiaryStatus, dateValidFrom: string, individual: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, sexo: string | null, vulgo: string | null, numDocId: string | null, distrito: string | null, jsonExt: string } } | null } | null> } | null };

export type BenefitPlanHistoryQueryVariables = Exact<{
  id: string | number;
}>;


export type BenefitPlanHistoryQuery = { benefitPlanHistory: { edges: Array<{ node: { id: string, version: number, name: string, maxBeneficiaries: number | null, dateValidFrom: string, dateValidTo: string | null, dateUpdated: string | null, userUpdated: { username: string } | null } | null } | null> } | null };

export type CreateBenefitPlanMutationVariables = Exact<{
  input: CreateBenefitPlanMutationInput;
}>;


export type CreateBenefitPlanMutation = { createBenefitPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type BenefitPlanByMutationQueryVariables = Exact<{
  clientMutationId: string;
}>;


export type BenefitPlanByMutationQuery = { benefitPlan: { edges: Array<{ node: { id: string } | null } | null> } | null };

export type BenefitPlanCodeQueryVariables = Exact<{
  code: string;
}>;


export type BenefitPlanCodeQuery = { benefitPlan: { totalCount: number | null } | null };

export type CreateBeneficiaryMutationVariables = Exact<{
  input: CreateBeneficiaryMutationInput;
}>;


export type CreateBeneficiaryMutation = { createBeneficiary: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateBeneficiaryMutationVariables = Exact<{
  input: UpdateBeneficiaryMutationInput;
}>;


export type UpdateBeneficiaryMutation = { updateBeneficiary: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateGroupBeneficiaryMutationVariables = Exact<{
  input: CreateGroupBeneficiaryMutationInput;
}>;


export type CreateGroupBeneficiaryMutation = { createGroupBeneficiary: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateGroupBeneficiaryMutationVariables = Exact<{
  input: UpdateGroupBeneficiaryMutationInput;
}>;


export type UpdateGroupBeneficiaryMutation = { updateGroupBeneficiary: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateBenefitPlanMutationVariables = Exact<{
  input: UpdateBenefitPlanMutationInput;
}>;


export type UpdateBenefitPlanMutation = { updateBenefitPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteBenefitPlanMutationVariables = Exact<{
  input: DeleteBenefitPlanMutationInput;
}>;


export type DeleteBenefitPlanMutation = { deleteBenefitPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type CloseBenefitPlanMutationVariables = Exact<{
  input: CloseBenefitPlanMutationInput;
}>;


export type CloseBenefitPlanMutation = { closeBenefitPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type BeneficiaryExportQueryVariables = Exact<{
  plan: string | number;
  status?: BeneficiaryStatus | null | undefined;
  lastName?: string | null | undefined;
  parentLocation?: string | null | undefined;
  parentLocationLevel?: number | null | undefined;
  fields?: Array<string | null | undefined> | string | null | undefined;
  fieldsColumns?: unknown;
}>;


export type BeneficiaryExportQuery = { beneficiaryExport: string | null };

export type GroupBeneficiaryExportQueryVariables = Exact<{
  plan: string | number;
  status?: GroupBeneficiaryStatus | null | undefined;
  code?: string | null | undefined;
  parentLocation?: string | null | undefined;
  parentLocationLevel?: number | null | undefined;
  fields?: Array<string | null | undefined> | string | null | undefined;
  fieldsColumns?: unknown;
}>;


export type GroupBeneficiaryExportQuery = { groupBeneficiaryExport: string | null };

export type LocationsQueryVariables = Exact<{
  type?: string | null | undefined;
  parentUuid?: string | null | undefined;
}>;


export type LocationsQuery = { locations: { edges: Array<{ node: { id: string, uuid: string, code: string | null, name: string | null, type: string } | null } | null> } | null };

export type TicketLookupsQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketLookupsQuery = { ticketPriorities: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ordem: number } | null } | null> } | null, ticketCategories: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, parent: { id: string, uuid: string } | null } | null } | null> } | null, ticketChannels: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string } | null } | null> } | null, ticketFlags: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string } | null } | null> } | null };

export type TicketListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: Array<string | null | undefined> | string | null | undefined;
  search?: string | null | undefined;
  statusIn?: Array<TicketStatus | null | undefined> | TicketStatus | null | undefined;
  priorityId?: string | number | null | undefined;
  categoryId?: string | number | null | undefined;
  channelId?: string | number | null | undefined;
  flagsId?: string | number | null | undefined;
  myQueue?: boolean | null | undefined;
  involvesChildren?: boolean | null | undefined;
  isAnonymous?: boolean | null | undefined;
  functionalAreaId?: string | number | null | undefined;
  reporterDistrictId?: string | number | null | undefined;
  attendingStaffId?: string | number | null | undefined;
}>;


export type TicketListQuery = { tickets: { totalCount: number | null, edges: Array<{ node: { id: string, code: string | null, title: string | null, description: string | null, status: TicketStatus, dateCreated: string | null, dueDate: string | null, isAnonymous: boolean, reporterName: string | null, reporterFirstName: string | null, reporterLastName: string | null, priority: { id: string, uuid: string, codigo: string, nome: string, ordem: number } | null, category: { id: string, uuid: string, nome: string } | null, channel: { id: string, uuid: string, nome: string } | null, attendingStaff: { id: string, username: string } | null } | null } | null> } | null };

export type TicketCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketCountsQuery = { mine: { totalCount: number | null } | null, received: { totalCount: number | null } | null, pending: { totalCount: number | null } | null, resolved: { totalCount: number | null } | null, closed: { totalCount: number | null } | null };

export type TicketDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type TicketDetailQuery = { tickets: { edges: Array<{ node: { id: string, code: string | null, title: string | null, description: string | null, status: TicketStatus, resolutionAgreements: string | null, dateCreated: string | null, dateUpdated: string | null, dateOfIncident: string | null, dueDate: string | null, isAnonymous: boolean, involvesChildren: boolean, reporterId: string | null, reporterTypeName: string | null, reporterName: string | null, reporterFirstName: string | null, reporterLastName: string | null, reporterPhone: string | null, reporterIdNumber: string | null, reporterLocality: string | null, reporterNia: string | null, reporterGender: TicketReporterGender | null, reporterDob: string | null, reporterOtherContact: string | null, admissionDate: string | null, rejectionReason: string | null, resolutionDate: string | null, attachmentsCount: number | null, reporterDistrict: { id: string, uuid: string, name: string | null } | null, functionalArea: { id: string, name: string } | null, admittedBy: { username: string } | null, resolvedBy: { username: string } | null, involvedParties: { edges: Array<{ node: { id: string, nome: string } | null } | null> }, priority: { id: string, uuid: string, codigo: string, nome: string, ordem: number } | null, category: { id: string, uuid: string, nome: string, parent: { id: string, nome: string } | null } | null, channel: { id: string, uuid: string, nome: string } | null, flags: { id: string, uuid: string, nome: string } | null, attendingStaff: { id: string, username: string } | null, userCreated: { username: string } } | null } | null> } | null };

export type TicketByMutationQueryVariables = Exact<{
  clientMutationId: string;
}>;


export type TicketByMutationQuery = { tickets: { edges: Array<{ node: { id: string } | null } | null> } | null };

export type TicketCommentsQueryVariables = Exact<{
  ticket: string | number;
}>;


export type TicketCommentsQuery = { comments: { edges: Array<{ node: { id: string, comment: string, isResolution: boolean, dateCreated: string | null, commenterFirstName: string | null, commenterLastName: string | null, userCreated: { username: string } } | null } | null> } | null };

export type CreateTicketMutationVariables = Exact<{
  input: CreateTicketMutationInput;
}>;


export type CreateTicketMutation = { createTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketMutationVariables = Exact<{
  input: UpdateTicketMutationInput;
}>;


export type UpdateTicketMutation = { updateTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateCommentMutationVariables = Exact<{
  input: CreateCommentMutationInput;
}>;


export type CreateCommentMutation = { createComment: { clientMutationId: string | null, internalId: string | null } | null };

export type AdmitTicketMutationVariables = Exact<{
  input: AdmitTicketMutationInput;
}>;


export type AdmitTicketMutation = { admitTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type ResolveTicketMutationVariables = Exact<{
  input: ResolveTicketMutationInput;
}>;


export type ResolveTicketMutation = { resolveTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type ReopenTicketMutationVariables = Exact<{
  input: ReopenTicketMutationInput;
}>;


export type ReopenTicketMutation = { reopenTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type RejectTicketMutationVariables = Exact<{
  input: RejectTicketMutationInput;
}>;


export type RejectTicketMutation = { rejectTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type FunctionalAreasQueryVariables = Exact<{ [key: string]: never; }>;


export type FunctionalAreasQuery = { role: { edges: Array<{ node: { id: string, uuid: string, name: string } | null } | null> } | null };

export type InvolvedPartiesQueryVariables = Exact<{ [key: string]: never; }>;


export type InvolvedPartiesQuery = { ticketInvolvedParties: { edges: Array<{ node: { id: string, codigo: string, nome: string } | null } | null> } | null };

export type TicketAttachmentsQueryVariables = Exact<{
  ticket: string | number;
}>;


export type TicketAttachmentsQuery = { tickets: { edges: Array<{ node: { id: string, attachments: { edges: Array<{ node: { id: string, title: string | null, filename: string | null, mime: string | null, date: string, generalType: TicketAttachmentGeneralType, url: string | null, predefinedType: { id: string, ticketAttachmentType: string } | null } | null } | null> } } | null } | null> } | null };

export type TicketAttachmentDocumentQueryVariables = Exact<{
  ticket: string | number;
  id: string | number;
}>;


export type TicketAttachmentDocumentQuery = { tickets: { edges: Array<{ node: { id: string, attachments: { edges: Array<{ node: { id: string, filename: string | null, mime: string | null, document: string | null } | null } | null> } } | null } | null> } | null };

export type TicketAttachmentTypesQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketAttachmentTypesQuery = { ticketAttachmentType: { edges: Array<{ node: { id: string, ticketAttachmentType: string, validityTo: string | null } | null } | null> } | null };

export type CreateTicketAttachmentMutationVariables = Exact<{
  input: CreateTicketAttachmentMutationInput;
}>;


export type CreateTicketAttachmentMutation = { createTicketAttachment: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketAttachmentMutationVariables = Exact<{
  input: DeleteTicketAttachmentMutationInput;
}>;


export type DeleteTicketAttachmentMutation = { deleteTicketAttachment: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketMutationVariables = Exact<{
  input: DeleteTicketMutationInput;
}>;


export type DeleteTicketMutation = { deleteTicket: { clientMutationId: string | null, internalId: string | null } | null };

export type StaffUsersQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type StaffUsersQuery = { users: { totalCount: number | null, edges: Array<{ node: { id: string, username: string, iUser: { otherNames: string, lastName: string } | null } | null } | null> } | null };

export type GroupListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  orderBy?: Array<string | null | undefined> | string | null | undefined;
  sex?: string | null | undefined;
  parentLocation?: string | null | undefined;
  parentLocationLevel?: number | null | undefined;
  hasChild?: boolean | null | undefined;
  isIdProblem?: boolean | null | undefined;
}>;


export type GroupListQuery = { group: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, code: string, jsonExt: string, location: { id: string, name: string | null, type: string, parent: { id: string, name: string | null, type: string } | null } | null, head: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, sexo: string | null, vulgo: string | null, numDocId: string | null, jsonExt: string } | null } | null } | null> } | null };

export type GroupDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type GroupDetailQuery = { group: { edges: Array<{ node: { id: string, uuid: string | null, code: string, jsonExt: string, dateCreated: string | null, dateUpdated: string | null, location: { id: string, uuid: string, name: string | null, type: string, parent: { id: string, uuid: string, name: string | null, type: string } | null } | null, head: { id: string, uuid: string | null, firstName: string, lastName: string, jsonExt: string } | null } | null } | null> } | null };

export type CreateGroupMutationVariables = Exact<{
  input: CreateGroupMutationInput;
}>;


export type CreateGroupMutation = { createGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateGroupMutationVariables = Exact<{
  input: UpdateGroupMutationInput;
}>;


export type UpdateGroupMutation = { updateGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteGroupMutationVariables = Exact<{
  input: DeleteGroupMutationInput;
}>;


export type DeleteGroupMutation = { deleteGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type AddIndividualToGroupMutationVariables = Exact<{
  input: CreateGroupIndividualMutationInput;
}>;


export type AddIndividualToGroupMutation = { addIndividualToGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type EditIndividualInGroupMutationVariables = Exact<{
  input: UpdateGroupIndividualMutationInput;
}>;


export type EditIndividualInGroupMutation = { editIndividualInGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type RemoveIndividualFromGroupMutationVariables = Exact<{
  input: DeleteGroupIndividualMutationInput;
}>;


export type RemoveIndividualFromGroupMutation = { removeIndividualFromGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type HomeSummaryQueryVariables = Exact<{ [key: string]: never; }>;


export type HomeSummaryQuery = { dashboardSummary: { individualsCount: number | null, householdsCount: number | null, openTicketsCount: number | null, pendingPayrollsCount: number | null, monthlyPayments: Array<{ month: string | null, count: number | null, amount: number | null } | null> | null } | null };

export type RecentActivityQueryVariables = Exact<{
  first?: number | null | undefined;
}>;


export type RecentActivityQuery = { mutationLogs: { edges: Array<{ node: { id: string, clientMutationLabel: string | null, requestDateTime: string, status: number | null, user: { username: string } | null } | null } | null> } | null };

export type WorkflowsQueryVariables = Exact<{
  group?: string | null | undefined;
}>;


export type WorkflowsQuery = { workflow: Array<{ name: string | null, group: string | null } | null> | null };

export type IndividualUploadHistoryQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type IndividualUploadHistoryQuery = { individualDataUploadHistory: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, workflow: string, dateCreated: string | null, jsonExt: string | null, userCreated: { username: string }, dataUpload: { id: string, uuid: string | null, sourceName: string, sourceType: string, status: IndividualDataSourceUploadStatus, error: string, dateCreated: string | null, dateUpdated: string | null } } | null } | null> } | null };

export type BeneficiaryUploadHistoryQueryVariables = Exact<{
  plan?: string | number | null | undefined;
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type BeneficiaryUploadHistoryQuery = { beneficiaryDataUploadHistory: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, workflow: string, dateCreated: string | null, jsonExt: string | null, userCreated: { username: string }, benefitPlan: { id: string, code: string, name: string }, dataUpload: { id: string, uuid: string | null, sourceName: string, sourceType: string, status: IndividualDataSourceUploadStatus, error: string, dateCreated: string | null, dateUpdated: string | null } } | null } | null> } | null };

export type IndividualListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  orderBy?: Array<string | null | undefined> | string | null | undefined;
  sex?: string | null | undefined;
  parentLocation?: string | null | undefined;
  parentLocationLevel?: number | null | undefined;
  isIdProblem?: boolean | null | undefined;
  isChild?: boolean | null | undefined;
  isDeleted?: boolean | null | undefined;
}>;


export type IndividualListQuery = { individual: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, nib: string | null, jsonExt: string, sexo: string | null, vulgo: string | null, numDocId: string | null, distrito: string | null, location: { id: string, name: string | null } | null } | null } | null> } | null };

export type IndividualDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type IndividualDetailQuery = { individual: { edges: Array<{ node: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, nib: string | null, jsonExt: string, sexo: string | null, vulgo: string | null, numDocId: string | null, contactoTelefonico: string | null, dateCreated: string | null, dateUpdated: string | null, version: number, location: { id: string, uuid: string, name: string | null, type: string, parent: { id: string, uuid: string, name: string | null, type: string, parent: { id: string, uuid: string, name: string | null, type: string } | null } | null } | null, groupindividuals: { edges: Array<{ node: { id: string, role: GroupIndividualRole | null, recipientType: GroupIndividualRecipientType | null, group: { id: string, uuid: string | null, code: string } } | null } | null> } } | null } | null> } | null };

export type IndividualByMutationQueryVariables = Exact<{
  clientMutationId: string;
}>;


export type IndividualByMutationQuery = { individual: { edges: Array<{ node: { id: string, uuid: string | null } | null } | null> } | null };

export type IndividualHistoryQueryVariables = Exact<{
  id: string | number;
  first?: number | null | undefined;
}>;


export type IndividualHistoryQuery = { individualHistory: { edges: Array<{ node: { historyId: string, version: number, dateUpdated: string | null, firstName: string, lastName: string, userUpdated: { username: string } | null } | null } | null> } | null };

export type GroupMembersQueryVariables = Exact<{
  groupId: string | number;
}>;


export type GroupMembersQuery = { groupIndividual: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, role: GroupIndividualRole | null, recipientType: GroupIndividualRecipientType | null, jsonExt: string, individual: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, sexo: string | null, jsonExt: string } } | null } | null> } | null };

export type CreateIndividualMutationVariables = Exact<{
  input: CreateIndividualMutationInput;
}>;


export type CreateIndividualMutation = { createIndividual: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateIndividualMutationVariables = Exact<{
  input: UpdateIndividualMutationInput;
}>;


export type UpdateIndividualMutation = { updateIndividual: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteIndividualMutationVariables = Exact<{
  input: DeleteIndividualMutationInput;
}>;


export type DeleteIndividualMutation = { deleteIndividual: { clientMutationId: string | null, internalId: string | null } | null };

export type DuplicateCandidatesQueryVariables = Exact<{
  lastName?: string | null | undefined;
  dob?: string | null | undefined;
}>;


export type DuplicateCandidatesQuery = { individual: { edges: Array<{ node: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, location: { name: string | null } | null } | null } | null> } | null };

export type UndoDeleteIndividualMutationVariables = Exact<{
  input: UndoDeleteIndividualMutationInput;
}>;


export type UndoDeleteIndividualMutation = { undoDeleteIndividual: { clientMutationId: string | null, internalId: string | null } | null };

export type UploadPlansQueryVariables = Exact<{ [key: string]: never; }>;


export type UploadPlansQuery = { benefitPlan: { edges: Array<{ node: { id: string, code: string, name: string } | null } | null> } | null };

export type UploadPayrollsQueryVariables = Exact<{ [key: string]: never; }>;


export type UploadPayrollsQuery = { payroll: { edges: Array<{ node: { id: string, uuid: string | null, name: string, status: PayrollStatus } | null } | null> } | null };

export type PayrollListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: Array<string | null | undefined> | string | null | undefined;
  search?: string | null | undefined;
  statusIn?: Array<PayrollStatus | null | undefined> | PayrollStatus | null | undefined;
  cycle?: string | number | null | undefined;
  plan?: string | number | null | undefined;
  method?: string | null | undefined;
}>;


export type PayrollListQuery = { payroll: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, name: string, status: PayrollStatus, paymentMethod: string | null, paymentDate: string | null, dateCreated: string | null, benefitPlanNameCode: string | null, paymentCycle: { id: string, code: string } | null, paymentPlan: { id: string, name: string | null } | null, bistpSummary: { total: number | null, reconciled: number | null, rejected: number | null, pending: number | null, skippedNib: number | null, sendFailed: number | null } | null } | null } | null> } | null };

export type PayrollCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type PayrollCountsQuery = { pending: { totalCount: number | null } | null, approved: { totalCount: number | null } | null, reconciled: { totalCount: number | null } | null, rejected: { totalCount: number | null } | null };

export type PayrollFilterOptionsQueryVariables = Exact<{ [key: string]: never; }>;


export type PayrollFilterOptionsQuery = { paymentCycle: { edges: Array<{ node: { id: string, uuid: string | null, code: string, startDate: string, endDate: string } | null } | null> } | null };

export type PayrollDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type PayrollDetailQuery = { payroll: { edges: Array<{ node: { id: string, uuid: string | null, name: string, status: PayrollStatus, paymentMethod: string | null, paymentDate: string | null, dateCreated: string | null, dateUpdated: string | null, dateValidFrom: string, dateValidTo: string | null, benefitPlanNameCode: string | null, userCreated: { username: string }, paymentCycle: { id: string, code: string, startDate: string, endDate: string } | null, paymentPlan: { id: string, name: string | null, code: string | null } | null, paymentPoint: { id: string, name: string, location: { id: string, name: string | null } } | null, bistpSummary: { total: number | null, reconciled: number | null, rejected: number | null, pending: number | null, skippedNib: number | null, sendFailed: number | null } | null } | null } | null> } | null };

export type PayrollSummaryQueryVariables = Exact<{
  payrollId: string;
}>;


export type PayrollSummaryQuery = { benefitsSummary: { totalAmountDue: string | null, totalAmountReceived: string | null } | null };

export type PayrollBenefitsQueryVariables = Exact<{
  payroll: string;
  first?: number | null | undefined;
  offset?: number | null | undefined;
  statusIn?: Array<BenefitConsumptionStatus | null | undefined> | BenefitConsumptionStatus | null | undefined;
  lastName?: string | null | undefined;
}>;


export type PayrollBenefitsQuery = { benefitConsumptionByPayroll: { totalCount: number | null, edges: Array<{ node: { id: string, code: string, amount: string | null, status: BenefitConsumptionStatus, receipt: string | null, paymentDate: string | null, jsonExt: string | null, nia: string | null, beneficiaryStatus: string | null, individual: { id: string, uuid: string | null, firstName: string, lastName: string, dob: string, vulgo: string | null, distrito: string | null, numDocId: string | null, nib: string | null, jsonExt: string } } | null } | null> } | null };

export type RejectPayrollMutationVariables = Exact<{
  input: RejectPayrollMutationInput;
}>;


export type RejectPayrollMutation = { rejectPayroll: { clientMutationId: string | null, internalId: string | null } | null };

export type ClosePayrollMutationVariables = Exact<{
  input: ClosePayrollMutationInput;
}>;


export type ClosePayrollMutation = { closePayroll: { clientMutationId: string | null, internalId: string | null } | null };

export type PaymentCycleListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  status?: PaymentCycleStatus | null | undefined;
}>;


export type PaymentCycleListQuery = { paymentCycle: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, code: string, startDate: string, endDate: string, status: PaymentCycleStatus, dateCreated: string | null } | null } | null> } | null };

export type PayrollFormOptionsQueryVariables = Exact<{
  benefitPlanId?: string | null | undefined;
}>;


export type PayrollFormOptionsQuery = { paymentPlan: { edges: Array<{ node: { id: string, code: string | null, name: string | null, benefitPlanId: string | null, periodicity: number } | null } | null> } | null, paymentPoint: { edges: Array<{ node: { id: string, name: string, location: { id: string, name: string | null } } | null } | null> } | null, paymentCycle: { edges: Array<{ node: { id: string, code: string, startDate: string, endDate: string, status: PaymentCycleStatus } | null } | null> } | null };

export type CreatePayrollMutationVariables = Exact<{
  input: CreatePayrollMutationInput;
}>;


export type CreatePayrollMutation = { createPayroll: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdatePayrollPaymentDateMutationVariables = Exact<{
  input: UpdatePayrollPaymentDateMutationInput;
}>;


export type UpdatePayrollPaymentDateMutation = { updatePayrollPaymentDate: { clientMutationId: string | null, internalId: string | null } | null };

export type MakePaymentForPayrollMutationVariables = Exact<{
  input: MakePaymentForPayrollMutationInput;
}>;


export type MakePaymentForPayrollMutation = { makePaymentForPayroll: { clientMutationId: string | null, internalId: string | null } | null };

export type ReconciliationUploadsQueryVariables = Exact<{
  payroll?: string | number | null | undefined;
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type ReconciliationUploadsQuery = { csvReconciliationUpload: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, fileName: string | null, status: CsvReconciliationUploadStatus, error: string, jsonExt: string | null, dateCreated: string | null, userCreated: { username: string } } | null } | null> } | null };

export type CreatePaymentCycleMutationVariables = Exact<{
  input: CreatePaymentCycleMutationInput;
}>;


export type CreatePaymentCycleMutation = { createPaymentCycle: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdatePaymentCycleMutationVariables = Exact<{
  input: UpdatePaymentCycleMutationInput;
}>;


export type UpdatePaymentCycleMutation = { updatePaymentCycle: { clientMutationId: string | null, internalId: string | null } | null };

export type DeletePayrollMutationVariables = Exact<{
  input: DeletePayrollMutationInput;
}>;


export type DeletePayrollMutation = { deletePayroll: { clientMutationId: string | null, internalId: string | null } | null };

export type PepLookupsQueryVariables = Exact<{ [key: string]: never; }>;


export type PepLookupsQuery = { modulosPep: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ordem: number | null } | null } | null> } | null, tiposEncaminhamento: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string } | null } | null> } | null };

export type SessaoListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  codigo?: string | null | undefined;
  distritoId?: string | number | null | undefined;
  moduloId?: string | number | null | undefined;
  status?: SessaoPepStatus | null | undefined;
}>;


export type SessaoListQuery = { sessoesPep: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigoSessao: string, dataSessao: string, horaSessao: unknown, zona: string, numeroFamilias: number, temSupervisao: boolean, status: SessaoPepStatus, distrito: { id: string, name: string | null } | null, modulo: { id: string, codigo: string, nome: string } | null, grupoFamilia: { id: string, codigo: string, nome: string } | null, tecnicosFormadores: Array<{ id: string, username: string } | null> | null, presencas: { totalCount: number | null }, execucao: { id: string } | null, supervisoes: { totalCount: number | null } } | null } | null> } | null };

export type SessaoDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type SessaoDetailQuery = { sessaoPep: { id: string, uuid: string, codigoSessao: string, dataPlanejamento: string, dataSessao: string, horaSessao: unknown, diaSemana: SessaoPepDiaSemana, zona: string, numeroFamilias: number, tempoDeslocamento: number | null, temSupervisao: boolean, status: SessaoPepStatus, feedbackDocumentacao: string, observacoes: string | null, mesModuloAnterior: string | null, distrito: { id: string, uuid: string, name: string | null } | null, modulo: { id: string, codigo: string, nome: string } | null, grupoFamilia: { id: string, codigo: string, nome: string, numeroFamilias: number, localidade: { id: string, name: string | null } | null } | null, coordenadorDistrital: { id: string, username: string } | null, tecnicoSocial: { id: string, username: string } | null, tecnicosFormadores: Array<{ id: string, username: string } | null> | null, presencas: { totalCount: number | null, edges: Array<{ node: { id: string, familiaId: string, nomeFamilia: string | null, estado: PresencaSessaoEstado, codigoEncaminhamento: string | null, observacoes: string | null, tipoEncaminhamento: { id: string, nome: string } | null } | null } | null> }, execucao: { id: string, dataExecucao: string, numeroCuidadores: ExecucaoSessaoNumeroCuidadores, necessitaEncaminhamento: boolean, observacoes: string | null, praticasPositivas: string, outrasPraticasPositivas: string | null, desafiosTransmissao: string, outrosDesafios: string | null, autoAvaliacaoPontosFortes: string, autoAvaliacaoPontosAtencao: string, avaliacaoMetodologia: string, formador: { username: string } | null, localidade: { name: string | null } | null, supervisor: { username: string } | null } | null, supervisoes: { edges: Array<{ node: { id: string, dataSupervisao: string, numeroParticipantes: SupervisaoSessaoNumeroParticipantes, necessitaEncaminhamento: boolean, feedbackPontosFortes: string | null, feedbackDesafios: string | null, compromissoFormador: string | null, identificadorGrupo: string, dataModuloAnterior: string | null, observacoes: string | null, praticasPositivasEstrategias: string, desafiosTransmissao: string, autoAvaliacaoPontosFortes: string, autoAvaliacaoPontosAtencao: string, metodologiaPassos: string, supervisor: { username: string } | null, formador: { username: string } | null, localidade: { name: string | null } | null } | null } | null> } } | null };

export type GrupoFamiliarListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  distritoId?: string | null | undefined;
  ativo?: boolean | null | undefined;
}>;


export type GrupoFamiliarListQuery = { gruposFamiliares: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, numeroFamilias: number, ativo: boolean, distrito: { id: string, name: string | null } | null, localidade: { id: string, name: string | null } | null, sessaopepSet: { totalCount: number | null } } | null } | null> } | null };

export type EncaminhamentoListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  status?: EncaminhamentoSessaoStatus | null | undefined;
}>;


export type EncaminhamentoListQuery = { encaminhamentosSessao: { totalCount: number | null, edges: Array<{ node: { id: string, codigoEncaminhamento: string, nomeFamilia: string, familiaId: string, descricao: string, status: EncaminhamentoSessaoStatus, dataEncaminhamento: string, dataConclusao: string | null, observacoes: string | null, tipoEncaminhamento: { id: string, nome: string } | null, tecnicoResponsavel: { id: string, username: string } | null, sessao: { id: string, codigoSessao: string } | null } | null } | null> } | null };

export type RelatoriosDistritaisQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  ano?: number | null | undefined;
}>;


export type RelatoriosDistritaisQuery = { relatoriosDistritais: { totalCount: number | null, edges: Array<{ node: { id: string, periodo: RelatorioDistritalBimestralPeriodo, ano: number, periodoInicio: string, periodoFim: string, numeroSessoesConduzidas: number, numeroSessoesEsperadas: number, numeroFamiliasPresentes: number, numeroFamiliasEsperadas: number, percentualSessoes: string, percentualFamilias: string, numeroLocalidadesAtendidas: number, numeroFamiliasAtendidas: number, numeroTecnicosFormadores: number, numeroFamiliasMigraram: number, numeroSessoesPerdidas: number, observacoes: string | null, dadosTecnicos: string, dadosEncaminhamentos: string, distrito: { id: string, uuid: string, name: string | null }, coordenadorDistrital: { id: string, username: string }, tecnicoAdministrativo: { id: string, username: string } | null } | null } | null> } | null };

export type RoteirosQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type RoteirosQuery = { roteirosReuniaoBimestral: { totalCount: number | null, edges: Array<{ node: { id: string, dataReuniao: string, horario: unknown, principaisDesafios: string | null, oportunidadesMelhoria: string | null, apreciacaoRelatorios: string | null, planoAcao: string | null, proximaReuniao: string | null, dataProximaReuniao: string | null, participantes: string, participantesManuais: string, resumoDaAgenda: string, coordenadorNacional: { id: string, username: string } | null } | null } | null> } | null };

export type RelatoriosSupervisaoQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  ano?: number | null | undefined;
}>;


export type RelatoriosSupervisaoQuery = { relatoriosSupervisaoBimestral: { totalCount: number | null, edges: Array<{ node: { id: string, periodo: RelatorioSupervisaoBimestralPeriodo, ano: number, numeroSessoes: number, numeroTecnicosFormadores: number, observacoes: string | null, supervisores: string, avaliacoesTecnicos: string, sessoesPep: string, modulosDificuldade: string, distrito: { id: string, uuid: string, name: string | null } | null } | null } | null> } | null };

export type PepUsersQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type PepUsersQuery = { users: { totalCount: number | null, edges: Array<{ node: { id: string, username: string, iUser: { otherNames: string, lastName: string } | null } | null } | null> } | null };

export type CreateSessaoPepMutationVariables = Exact<{
  input: CreateSessaoPepMutationInput;
}>;


export type CreateSessaoPepMutation = { createSessaoPep: { clientMutationId: string | null, internalId: string | null } | null };

export type CreatePresencaSessaoMutationVariables = Exact<{
  input: CreatePresencaSessaoMutationInput;
}>;


export type CreatePresencaSessaoMutation = { createPresencaSessao: { clientMutationId: string | null, internalId: string | null } | null };

export type RegistrarPresencasBatchMutationVariables = Exact<{
  input: RegistrarPresencasBatchMutationInput;
}>;


export type RegistrarPresencasBatchMutation = { registrarPresencasBatch: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateExecucaoSessaoMutationVariables = Exact<{
  input: CreateExecucaoSessaoMutationInput;
}>;


export type CreateExecucaoSessaoMutation = { createExecucaoSessao: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateSupervisaoSessaoMutationVariables = Exact<{
  input: CreateSupervisaoSessaoMutationInput;
}>;


export type CreateSupervisaoSessaoMutation = { createSupervisaoSessao: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateEncaminhamentoMutationVariables = Exact<{
  input: CreateEncaminhamentoMutationInput;
}>;


export type CreateEncaminhamentoMutation = { createEncaminhamento: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateEncaminhamentoMutationVariables = Exact<{
  input: UpdateEncaminhamentoMutationInput;
}>;


export type UpdateEncaminhamentoMutation = { updateEncaminhamento: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateRelatorioDistritalMutationVariables = Exact<{
  input: CreateRelatorioDistritalMutationInput;
}>;


export type CreateRelatorioDistritalMutation = { createRelatorioDistrital: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateRelatorioDistritalMutationVariables = Exact<{
  input: UpdateRelatorioDistritalMutationInput;
}>;


export type UpdateRelatorioDistritalMutation = { updateRelatorioDistrital: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateRelatorioSupervisaoMutationVariables = Exact<{
  input: CreateRelatorioSupervisaoMutationInput;
}>;


export type CreateRelatorioSupervisaoMutation = { createRelatorioSupervisao: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateRelatorioSupervisaoMutationVariables = Exact<{
  input: UpdateRelatorioSupervisaoMutationInput;
}>;


export type UpdateRelatorioSupervisaoMutation = { updateRelatorioSupervisao: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateRoteiroReuniaoMutationVariables = Exact<{
  input: CreateRoteiroReuniaoMutationInput;
}>;


export type CreateRoteiroReuniaoMutation = { createRoteiroReuniao: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateRoteiroReuniaoMutationVariables = Exact<{
  input: UpdateRoteiroReuniaoMutationInput;
}>;


export type UpdateRoteiroReuniaoMutation = { updateRoteiroReuniao: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateGrupoFamiliarMutationVariables = Exact<{
  input: CreateGrupoFamiliarMutationInput;
}>;


export type CreateGrupoFamiliarMutation = { createGrupoFamiliar: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateGrupoFamiliarMutationVariables = Exact<{
  input: UpdateGrupoFamiliarMutationInput;
}>;


export type UpdateGrupoFamiliarMutation = { updateGrupoFamiliar: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteGrupoFamiliarMutationVariables = Exact<{
  input: DeleteGrupoFamiliarMutationInput;
}>;


export type DeleteGrupoFamiliarMutation = { deleteGrupoFamiliar: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateSessaoPepMutationVariables = Exact<{
  input: UpdateSessaoPepMutationInput;
}>;


export type UpdateSessaoPepMutation = { updateSessaoPep: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteSessaoPepMutationVariables = Exact<{
  input: DeleteSessaoPepMutationInput;
}>;


export type DeleteSessaoPepMutation = { deleteSessaoPep: { clientMutationId: string | null, internalId: string | null } | null };

export type PresencasListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  estado?: PresencaSessaoEstado | null | undefined;
}>;


export type PresencasListQuery = { presencasSessao: { totalCount: number | null, edges: Array<{ node: { id: string, familiaId: string, nomeFamilia: string | null, estado: PresencaSessaoEstado, codigoEncaminhamento: string | null, observacoes: string | null, tipoEncaminhamento: { nome: string } | null, sessao: { id: string, codigoSessao: string, dataSessao: string, distrito: { name: string | null } | null } | null } | null } | null> } | null };

export type ExecucoesListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  encaminhamento?: boolean | null | undefined;
}>;


export type ExecucoesListQuery = { execucoesSessao: { totalCount: number | null, edges: Array<{ node: { id: string, dataExecucao: string, numeroCuidadores: ExecucaoSessaoNumeroCuidadores, necessitaEncaminhamento: boolean, observacoes: string | null, praticasPositivas: string, outrasPraticasPositivas: string | null, desafiosTransmissao: string, outrosDesafios: string | null, autoAvaliacaoPontosFortes: string, autoAvaliacaoPontosAtencao: string, avaliacaoMetodologia: string, formador: { username: string } | null, localidade: { name: string | null } | null, supervisor: { username: string } | null, sessao: { id: string, codigoSessao: string, distrito: { name: string | null } | null } | null } | null } | null> } | null };

export type SupervisoesListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  encaminhamento?: boolean | null | undefined;
}>;


export type SupervisoesListQuery = { supervisoesSessao: { totalCount: number | null, edges: Array<{ node: { id: string, dataSupervisao: string, numeroParticipantes: SupervisaoSessaoNumeroParticipantes, necessitaEncaminhamento: boolean, feedbackPontosFortes: string | null, feedbackDesafios: string | null, compromissoFormador: string | null, identificadorGrupo: string, dataModuloAnterior: string | null, observacoes: string | null, praticasPositivasEstrategias: string, desafiosTransmissao: string, autoAvaliacaoPontosFortes: string, autoAvaliacaoPontosAtencao: string, metodologiaPassos: string, supervisor: { username: string } | null, formador: { username: string } | null, localidade: { name: string | null } | null, sessao: { id: string, codigoSessao: string, distrito: { name: string | null } | null } | null } | null } | null> } | null };

export type PepFamilyHeadQueryVariables = Exact<{
  id?: string | number | null | undefined;
}>;


export type PepFamilyHeadQuery = { individual: { edges: Array<{ node: { uuid: string | null, firstName: string, lastName: string } | null } | null> } | null };

export type PepFamilyGroupHeadQueryVariables = Exact<{
  id?: string | number | null | undefined;
}>;


export type PepFamilyGroupHeadQuery = { group: { edges: Array<{ node: { uuid: string | null, code: string, head: { firstName: string, lastName: string } | null } | null } | null> } | null };

export type GrupoFamiliarDetailQueryVariables = Exact<{
  codigo?: string | null | undefined;
  sFirst?: number | null | undefined;
  sOffset?: number | null | undefined;
}>;


export type GrupoFamiliarDetailQuery = { gruposFamiliares: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, numeroFamilias: number, ativo: boolean, distrito: { id: string, uuid: string, name: string | null } | null, localidade: { id: string, name: string | null } | null, sessaopepSet: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigoSessao: string, dataSessao: string, status: SessaoPepStatus } | null } | null> } } | null } | null> } | null };

export type GrupoFamiliarMembrosQueryVariables = Exact<{
  codigo?: string | null | undefined;
  ativos?: boolean | null | undefined;
  search?: string | null | undefined;
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type GrupoFamiliarMembrosQuery = { gruposFamiliares: { edges: Array<{ node: { id: string, membros: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, dataEntrada: string, dataSaida: string | null, observacoes: string | null, agregado: { id: string, uuid: string | null, code: string, head: { id: string, uuid: string | null, firstName: string, lastName: string } | null, location: { name: string | null } | null } | null } | null } | null> } | null } | null } | null> } | null };

export type GruposDoAgregadoQueryVariables = Exact<{
  agregadoId?: string | null | undefined;
}>;


export type GruposDoAgregadoQuery = { gruposFamiliares: { edges: Array<{ node: { id: string, codigo: string, nome: string } | null } | null> } | null };

export type AdicionarFamiliasGrupoMutationVariables = Exact<{
  input: AdicionarFamiliasGrupoMutationInput;
}>;


export type AdicionarFamiliasGrupoMutation = { adicionarFamiliasGrupo: { clientMutationId: string | null, internalId: string | null } | null };

export type RemoverFamiliaGrupoMutationVariables = Exact<{
  input: RemoverFamiliaGrupoMutationInput;
}>;


export type RemoverFamiliaGrupoMutation = { removerFamiliaGrupo: { clientMutationId: string | null, internalId: string | null } | null };

export type ChangeMyPasswordMutationVariables = Exact<{
  input: ChangePasswordMutationInput;
}>;


export type ChangeMyPasswordMutation = { changePassword: { clientMutationId: string | null } | null };

export type RegistryIndicatorsQueryVariables = Exact<{
  loc?: string | null | undefined;
  level?: number | null | undefined;
}>;


export type RegistryIndicatorsQuery = { individuals: { totalCount: number | null } | null, women: { totalCount: number | null } | null, children: { totalCount: number | null } | null, idProblems: { totalCount: number | null } | null, groups: { totalCount: number | null } | null, groupsWithChild: { totalCount: number | null } | null, groupIdProblems: { totalCount: number | null } | null };

export type InvoiceCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type InvoiceCountsQuery = { draft: { totalCount: number | null } | null, validated: { totalCount: number | null } | null, paid: { totalCount: number | null } | null, unpaid: { totalCount: number | null } | null, reconciled: { totalCount: number | null } | null, cancelled: { totalCount: number | null } | null };

export type RoleListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  str?: string | null | undefined;
  isBlocked?: boolean | null | undefined;
  isSystem?: boolean | null | undefined;
}>;


export type RoleListQuery = { role: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, name: string, altLanguage: string | null, isSystem: number, isBlocked: boolean, validityFrom: string, rights: { totalCount: number | null } } | null } | null> } | null };

export type RoleDetailQueryVariables = Exact<{
  uuid: string;
}>;


export type RoleDetailQuery = { role: { edges: Array<{ node: { id: string, uuid: string, name: string, altLanguage: string | null, isSystem: number, isBlocked: boolean, validityFrom: string } | null } | null> } | null };

export type ModulesPermissionsQueryVariables = Exact<{ [key: string]: never; }>;


export type ModulesPermissionsQuery = { modulesPermissions: { modulePermsList: Array<{ moduleName: string | null, permissions: Array<{ permsName: string | null, permsValue: number | null } | null> | null } | null> | null } | null };

export type CreateRoleMutationVariables = Exact<{
  input: CreateRoleMutationInput;
}>;


export type CreateRoleMutation = { createRole: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateRoleMutationVariables = Exact<{
  input: UpdateRoleMutationInput;
}>;


export type UpdateRoleMutation = { updateRole: { clientMutationId: string | null, internalId: string | null } | null };

export type DuplicateRoleMutationVariables = Exact<{
  input: DuplicateRoleMutationInput;
}>;


export type DuplicateRoleMutation = { duplicateRole: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteRoleMutationVariables = Exact<{
  input: DeleteRoleMutationInput;
}>;


export type DeleteRoleMutation = { deleteRole: { clientMutationId: string | null, internalId: string | null } | null };

export type RoleRightsQueryVariables = Exact<{
  uuid: string;
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type RoleRightsQuery = { roleRight: { totalCount: number | null, edges: Array<{ node: { rightId: number } | null } | null> } | null };

export type UserListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  str?: string | null | undefined;
  roleId?: number | null | undefined;
  districtId?: number | null | undefined;
  showDeleted?: boolean | null | undefined;
}>;


export type UserListQuery = { users: { totalCount: number | null, edges: Array<{ node: { id: string, username: string, iUser: { id: string, otherNames: string, lastName: string, email: string | null, phone: string | null, lastLogin: string | null, languageId: string | null, roles: Array<{ id: string, name: string } | null> | null } | null } | null } | null> } | null };

export type UserDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type UserDetailQuery = { users: { edges: Array<{ node: { id: string, username: string, iUser: { id: string, otherNames: string, lastName: string, email: string | null, phone: string | null, lastLogin: string | null, languageId: string | null, roles: Array<{ id: string, name: string } | null> | null } | null } | null } | null> } | null };

export type CreateUserMutationVariables = Exact<{
  input: CreateUserMutationInput;
}>;


export type CreateUserMutation = { createUser: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateUserMutationVariables = Exact<{
  input: UpdateUserMutationInput;
}>;


export type UpdateUserMutation = { updateUser: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteUserMutationVariables = Exact<{
  input: DeleteUserMutationInput;
}>;


export type DeleteUserMutation = { deleteUser: { clientMutationId: string | null, internalId: string | null } | null };

export type SchoolLookupsQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type SchoolLookupsQuery = { escolas: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, nome: string, codigo: string | null, distrito: { id: string, name: string | null } | null } | null } | null> } | null };

export type ModulosEducacionaisQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  escolaId?: string | null | undefined;
  distritoId?: string | null | undefined;
  faixa?: ModuloEducacionalFaixaDeFaltas | null | undefined;
  nia?: string | null | undefined;
}>;


export type ModulosEducacionaisQuery = { modulosEducacionais: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, nome: string, idade: number | null, sexo: ModuloEducacionalSexo | null, anoRegisto: number | null, nomeEncarregado: string | null, faixaDeFaltas: ModuloEducacionalFaixaDeFaltas | null, aproveitamentoPrimeiroTrimestre: ModuloEducacionalAproveitamentoPrimeiroTrimestre | null, dadosEscolaresCorrectos: boolean | null, escolaridadeActual: ModuloEducacionalEscolaridadeActual | null, disciplinas: Array<{ numeroDeFaltas: number | null } | null> | null, escola: { id: string, nome: string, distrito: { id: string, name: string | null } | null } | null, escolaActual: { id: string, nome: string, distrito: { id: string, name: string | null } | null } | null, classe: { id: string, nome: string } | null, classeQueFrequenta: { id: string, nome: string } | null, aluno: { id: string, nia: string | null, individual: { id: string, uuid: string | null }, distrito: { id: string, name: string | null } | null } | null } | null } | null> } | null };

export type SchoolFormLookupsQueryVariables = Exact<{ [key: string]: never; }>;


export type SchoolFormLookupsQuery = { classes: { edges: Array<{ node: { id: string, codigo: string, nome: string, nivel: ClasseNivel | null, ordem: number | null, disciplinasAssociadas: { edges: Array<{ node: { id: string, quantidadeFaltasAceitaveis: number | null, limiteFaltas: number | null, disciplina: { id: string, nome: string, nivel: DisciplinaNivel, quantidadeFaltasAceitaveis: number | null } | null } | null } | null> } } | null } | null> } | null, disciplinas: { edges: Array<{ node: { id: string, nome: string, nivel: DisciplinaNivel, quantidadeFaltasAceitaveis: number | null } | null } | null> } | null };

export type AlunoListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  search?: string | null | undefined;
  sexo?: AlunoSexo | null | undefined;
  distritoId?: string | number | null | undefined;
  escolaId?: string | number | null | undefined;
  escolaridadeActual?: AlunoEscolaridadeActual | null | undefined;
  ativo?: boolean | null | undefined;
  nia?: string | null | undefined;
}>;


export type AlunoListQuery = { alunos: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, nia: string | null, firstName: string | null, lastName: string | null, dob: string | null, sexo: AlunoSexo | null, idMembroCrianca: string | null, idDaCrianca: string | null, nomeEncarregado: string | null, pontoReferencia: string | null, meioResidencia: string | null, escolaridadeActual: AlunoEscolaridadeActual | null, dadosEscolaresCorrectos: boolean | null, anoLectivo: string | null, ativo: boolean, distrito: { id: string, uuid: string, name: string | null } | null, localidade: { id: string, name: string | null } | null, escola: { id: string, nome: string, distrito: { id: string, name: string | null } | null } | null, classe: { id: string, nome: string } | null, classeQueFrequenta: { id: string, nome: string } | null, individual: { id: string, uuid: string | null } } | null } | null> } | null };

export type AlunoDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type AlunoDetailQuery = { aluno: { id: string, uuid: string, nia: string | null, firstName: string | null, lastName: string | null, dob: string | null, sexo: AlunoSexo | null, idMembroCrianca: string | null, idDaCrianca: string | null, nomeEncarregado: string | null, pontoReferencia: string | null, meioResidencia: string | null, escolaridadeActual: AlunoEscolaridadeActual | null, dadosEscolaresCorrectos: boolean | null, anoLectivo: string | null, ativo: boolean, distrito: { id: string, uuid: string, name: string | null } | null, localidade: { id: string, name: string | null } | null, escola: { id: string, nome: string, distrito: { id: string, name: string | null } | null } | null, classe: { id: string, nome: string } | null, classeQueFrequenta: { id: string, nome: string } | null, individual: { id: string, uuid: string | null } } | null };

export type ModuloEducacionalDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type ModuloEducacionalDetailQuery = { moduloEducacional: { id: string, uuid: string, nome: string, idade: number | null, sexo: ModuloEducacionalSexo | null, anoRegisto: number | null, nomeEncarregado: string | null, idMembroCrianca: string | null, idDaCrianca: string | null, dataNascimento: string | null, escolaridadeActual: ModuloEducacionalEscolaridadeActual | null, dadosEscolaresCorrectos: boolean | null, informacoesLocalizacao: string, observacoes: string | null, aluno: { id: string, firstName: string | null, lastName: string | null, distrito: { id: string, name: string | null } | null } | null, escola: { id: string, nome: string, distrito: { id: string, name: string | null } | null } | null, escolaActual: { id: string, nome: string, distrito: { id: string, name: string | null } | null } | null, classe: { id: string, nome: string } | null, classeQueFrequenta: { id: string, nome: string } | null, disciplinas: Array<{ tipo: ModuloEducacionalDisciplinaTipo, numeroDeFaltas: number | null, trimestre: number | null, disciplina: { id: string, nome: string, nivel: DisciplinaNivel } | null } | null> | null } | null };

export type CreateAlunoMutationVariables = Exact<{
  input: CreateAlunoMutationInput;
}>;


export type CreateAlunoMutation = { createAluno: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateAlunoMutationVariables = Exact<{
  input: UpdateAlunoMutationInput;
}>;


export type UpdateAlunoMutation = { updateAluno: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteAlunoMutationVariables = Exact<{
  input: DeleteAlunoMutationInput;
}>;


export type DeleteAlunoMutation = { deleteAluno: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateModuloEducacionalMutationVariables = Exact<{
  input: CreateModuloEducacionalMutationInput;
}>;


export type CreateModuloEducacionalMutation = { createModuloEducacional: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateModuloEducacionalMutationVariables = Exact<{
  input: UpdateModuloEducacionalMutationInput;
}>;


export type UpdateModuloEducacionalMutation = { updateModuloEducacional: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteModuloEducacionalMutationVariables = Exact<{
  input: DeleteModuloEducacionalMutationInput;
}>;


export type DeleteModuloEducacionalMutation = { deleteModuloEducacional: { clientMutationId: string | null, internalId: string | null } | null };

export type ChangeIndividualGroupMutationVariables = Exact<{
  input: ChangeIndividualGroupMutationInput;
}>;


export type ChangeIndividualGroupMutation = { changeIndividualGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type IndividualHouseholdQueryVariables = Exact<{
  id: string | number;
}>;


export type IndividualHouseholdQuery = { individual: { edges: Array<{ node: { groupindividuals: { edges: Array<{ node: { role: GroupIndividualRole | null, group: { code: string, jsonExt: string, location: { uuid: string, name: string | null, type: string, parent: { uuid: string, name: string | null, type: string } | null } | null, head: { firstName: string, lastName: string } | null } } | null } | null> } } | null } | null> } | null };

export type ReferralTypesCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type ReferralTypesCatalogQuery = { tiposEncaminhamento: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, descricao: string | null } | null } | null> } | null };

export type CreateTipoEncaminhamentoCatMutationVariables = Exact<{
  input: CreateTipoEncaminhamentoMutationInput;
}>;


export type CreateTipoEncaminhamentoCatMutation = { createTipoEncaminhamento: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTipoEncaminhamentoCatMutationVariables = Exact<{
  input: UpdateTipoEncaminhamentoMutationInput;
}>;


export type UpdateTipoEncaminhamentoCatMutation = { updateTipoEncaminhamento: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTipoEncaminhamentoCatMutationVariables = Exact<{
  input: DeleteTipoEncaminhamentoMutationInput;
}>;


export type DeleteTipoEncaminhamentoCatMutation = { deleteTipoEncaminhamento: { clientMutationId: string | null, internalId: string | null } | null };

export type TicketFlagsCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketFlagsCatalogQuery = { ticketFlags: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, descricao: string | null } | null } | null> } | null };

export type CreateTicketFlagCatMutationVariables = Exact<{
  input: CreateTicketFlagMutationInput;
}>;


export type CreateTicketFlagCatMutation = { createTicketFlag: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketFlagCatMutationVariables = Exact<{
  input: UpdateTicketFlagMutationInput;
}>;


export type UpdateTicketFlagCatMutation = { updateTicketFlag: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketFlagCatMutationVariables = Exact<{
  input: DeleteTicketFlagMutationInput;
}>;


export type DeleteTicketFlagCatMutation = { deleteTicketFlag: { clientMutationId: string | null, internalId: string | null } | null };

export type TicketCategoriesCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketCategoriesCatalogQuery = { ticketCategories: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, descricao: string | null, parent: { id: string } | null } | null } | null> } | null };

export type CreateTicketCategoryCatMutationVariables = Exact<{
  input: CreateTicketCategoryMutationInput;
}>;


export type CreateTicketCategoryCatMutation = { createTicketCategory: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketCategoryCatMutationVariables = Exact<{
  input: UpdateTicketCategoryMutationInput;
}>;


export type UpdateTicketCategoryCatMutation = { updateTicketCategory: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketCategoryCatMutationVariables = Exact<{
  input: DeleteTicketCategoryMutationInput;
}>;


export type DeleteTicketCategoryCatMutation = { deleteTicketCategory: { clientMutationId: string | null, internalId: string | null } | null };

export type TicketChannelsCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketChannelsCatalogQuery = { ticketChannels: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, descricao: string | null } | null } | null> } | null };

export type CreateTicketChannelCatMutationVariables = Exact<{
  input: CreateTicketChannelMutationInput;
}>;


export type CreateTicketChannelCatMutation = { createTicketChannel: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketChannelCatMutationVariables = Exact<{
  input: UpdateTicketChannelMutationInput;
}>;


export type UpdateTicketChannelCatMutation = { updateTicketChannel: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketChannelCatMutationVariables = Exact<{
  input: DeleteTicketChannelMutationInput;
}>;


export type DeleteTicketChannelCatMutation = { deleteTicketChannel: { clientMutationId: string | null, internalId: string | null } | null };

export type TicketPrioritiesCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketPrioritiesCatalogQuery = { ticketPriorities: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, ordem: number } | null } | null> } | null };

export type CreateTicketPriorityCatMutationVariables = Exact<{
  input: CreateTicketPriorityMutationInput;
}>;


export type CreateTicketPriorityCatMutation = { createTicketPriority: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketPriorityCatMutationVariables = Exact<{
  input: UpdateTicketPriorityMutationInput;
}>;


export type UpdateTicketPriorityCatMutation = { updateTicketPriority: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketPriorityCatMutationVariables = Exact<{
  input: DeleteTicketPriorityMutationInput;
}>;


export type DeleteTicketPriorityCatMutation = { deleteTicketPriority: { clientMutationId: string | null, internalId: string | null } | null };

export type PepModulesCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type PepModulesCatalogQuery = { modulosPep: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, descricao: string | null, ordem: number | null, duracaoSemanas: number | null } | null } | null> } | null };

export type CreateModuloPepCatMutationVariables = Exact<{
  input: CreateModuloPepMutationInput;
}>;


export type CreateModuloPepCatMutation = { createModuloPep: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateModuloPepCatMutationVariables = Exact<{
  input: UpdateModuloPepMutationInput;
}>;


export type UpdateModuloPepCatMutation = { updateModuloPep: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteModuloPepCatMutationVariables = Exact<{
  input: DeleteModuloPepMutationInput;
}>;


export type DeleteModuloPepCatMutation = { deleteModuloPep: { clientMutationId: string | null, internalId: string | null } | null };

export type TicketInvolvedPartiesCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketInvolvedPartiesCatalogQuery = { ticketInvolvedParties: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, ativo: boolean, descricao: string | null } | null } | null> } | null };

export type CreateTicketInvolvedPartyCatMutationVariables = Exact<{
  input: CreateTicketInvolvedPartyMutationInput;
}>;


export type CreateTicketInvolvedPartyCatMutation = { createTicketInvolvedParty: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketInvolvedPartyCatMutationVariables = Exact<{
  input: UpdateTicketInvolvedPartyMutationInput;
}>;


export type UpdateTicketInvolvedPartyCatMutation = { updateTicketInvolvedParty: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketInvolvedPartyCatMutationVariables = Exact<{
  input: DeleteTicketInvolvedPartyMutationInput;
}>;


export type DeleteTicketInvolvedPartyCatMutation = { deleteTicketInvolvedParty: { clientMutationId: string | null, internalId: string | null } | null };

export type TicketAttachmentTypesCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type TicketAttachmentTypesCatalogQuery = { ticketAttachmentType: { edges: Array<{ node: { id: string, ticketAttachmentType: string, ticketGeneralType: TicketAttachmentTypeTicketGeneralType, isAutogenerated: boolean, validityTo: string | null } | null } | null> } | null };

export type CreateTicketAttachmentTypeCatMutationVariables = Exact<{
  input: CreateTicketAttachmentTypeMutationInput;
}>;


export type CreateTicketAttachmentTypeCatMutation = { createTicketAttachmentType: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTicketAttachmentTypeCatMutationVariables = Exact<{
  input: UpdateTicketAttachmentTypeMutationInput;
}>;


export type UpdateTicketAttachmentTypeCatMutation = { updateTicketAttachmentType: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTicketAttachmentTypeCatMutationVariables = Exact<{
  input: DeleteTicketAttachmentTypeMutationInput;
}>;


export type DeleteTicketAttachmentTypeCatMutation = { deleteTicketAttachmentType: { clientMutationId: string | null, internalId: string | null } | null };

export type SettingsContractsQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsContractsQuery = { contract: { edges: Array<{ node: { id: string, code: string, state: number | null, amountDue: number | null, amountNotified: number | null, paymentReference: string | null, dateValidFrom: string, dateValidTo: string | null, datePaymentDue: string | null, amendment: number, policyHolder: { id: string, code: string, tradeName: string } | null } | null } | null> } | null };

export type PolicyHoldersQueryVariables = Exact<{ [key: string]: never; }>;


export type PolicyHoldersQuery = { policyHolder: { edges: Array<{ node: { id: string, code: string, tradeName: string } | null } | null> } | null };

export type CreateContractSetMutationVariables = Exact<{
  input: CreateContractMutationInput;
}>;


export type CreateContractSetMutation = { createContract: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateContractSetMutationVariables = Exact<{
  input: UpdateContractMutationInput;
}>;


export type UpdateContractSetMutation = { updateContract: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteContractSetMutationVariables = Exact<{
  input: DeleteContractMutationInput;
}>;


export type DeleteContractSetMutation = { deleteContract: { clientMutationId: string | null, internalId: string | null } | null };

export type SubmitContractSetMutationVariables = Exact<{
  input: SubmitContractMutationInput;
}>;


export type SubmitContractSetMutation = { submitContract: { clientMutationId: string | null, internalId: string | null } | null };

export type ApproveContractSetMutationVariables = Exact<{
  input: ApproveContractMutationInput;
}>;


export type ApproveContractSetMutation = { approveContract: { clientMutationId: string | null, internalId: string | null } | null };

export type CounterContractSetMutationVariables = Exact<{
  input: CounterContractMutationInput;
}>;


export type CounterContractSetMutation = { counterContract: { clientMutationId: string | null, internalId: string | null } | null };

export type SettingsSubjectsQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsSubjectsQuery = { disciplinas: { edges: Array<{ node: { id: string, uuid: string, nome: string, nivel: DisciplinaNivel, ativo: boolean, quantidadeFaltasAceitaveis: number | null } | null } | null> } | null };

export type SettingsGradesQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsGradesQuery = { classes: { edges: Array<{ node: { id: string, uuid: string, codigo: string, nome: string, nivel: ClasseNivel | null, ordem: number | null, ativo: boolean, disciplinasAssociadas: { edges: Array<{ node: { id: string, quantidadeFaltasAceitaveis: number | null, disciplina: { id: string, nome: string } | null } | null } | null> } } | null } | null> } | null };

export type SettingsCoordinationsQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsCoordinationsQuery = { coordenacoesDistritais: { edges: Array<{ node: { id: string, uuid: string, ativo: boolean, observacoes: string | null, distrito: { id: string, uuid: string, name: string | null } | null, coordenador: { id: string, username: string } | null, tecnicoAdministrativo: { id: string, username: string } | null, tecnicosOperacionais: Array<{ id: string, tecnico: { id: string, username: string } | null } | null> | null } | null } | null> } | null };

export type CreateDisciplinaSetMutationVariables = Exact<{
  input: CreateDisciplinaMutationInput;
}>;


export type CreateDisciplinaSetMutation = { createDisciplina: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateClasseSetMutationVariables = Exact<{
  input: CreateClasseMutationInput;
}>;


export type CreateClasseSetMutation = { createClasse: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateCoordenacaoDistritalSetMutationVariables = Exact<{
  input: CreateCoordenacaoDistritalMutationInput;
}>;


export type CreateCoordenacaoDistritalSetMutation = { createCoordenacaoDistrital: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateDisciplinaSetMutationVariables = Exact<{
  input: UpdateDisciplinaMutationInput;
}>;


export type UpdateDisciplinaSetMutation = { updateDisciplina: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateClasseSetMutationVariables = Exact<{
  input: UpdateClasseMutationInput;
}>;


export type UpdateClasseSetMutation = { updateClasse: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateCoordenacaoDistritalSetMutationVariables = Exact<{
  input: UpdateCoordenacaoDistritalMutationInput;
}>;


export type UpdateCoordenacaoDistritalSetMutation = { updateCoordenacaoDistrital: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteDisciplinaSetMutationVariables = Exact<{
  input: DeleteDisciplinaMutationInput;
}>;


export type DeleteDisciplinaSetMutation = { deleteDisciplina: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteClasseSetMutationVariables = Exact<{
  input: DeleteClasseMutationInput;
}>;


export type DeleteClasseSetMutation = { deleteClasse: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteCoordenacaoDistritalSetMutationVariables = Exact<{
  input: DeleteCoordenacaoDistritalMutationInput;
}>;


export type DeleteCoordenacaoDistritalSetMutation = { deleteCoordenacaoDistrital: { clientMutationId: string | null, internalId: string | null } | null };

export type SettingsSchoolsQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type SettingsSchoolsQuery = { escolas: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string, nome: string, codigo: string | null, nivel: EscolaNivel | null, ativo: boolean, distrito: { id: string, uuid: string, name: string | null } | null, localidade: { id: string, uuid: string, name: string | null } | null } | null } | null> } | null };

export type CreateEscolaSetMutationVariables = Exact<{
  input: CreateEscolaMutationInput;
}>;


export type CreateEscolaSetMutation = { createEscola: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateEscolaSetMutationVariables = Exact<{
  input: UpdateEscolaMutationInput;
}>;


export type UpdateEscolaSetMutation = { updateEscola: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteEscolaSetMutationVariables = Exact<{
  input: DeleteEscolaMutationInput;
}>;


export type DeleteEscolaSetMutation = { deleteEscola: { clientMutationId: string | null, internalId: string | null } | null };

export type EtlServicesQueryVariables = Exact<{ [key: string]: never; }>;


export type EtlServicesQuery = { etlServicesByServiceName: { etlServices: Array<{ nameOfService: string | null } | null> | null } | null };

export type RunEtlMutationVariables = Exact<{
  input: EtlServiceMutationInput;
}>;


export type RunEtlMutation = { etlServiceMutation: { clientMutationId: string | null, internalId: string | null } | null };

export type SettingsLocationsQueryVariables = Exact<{
  type?: string | null | undefined;
  parentUuid?: string | null | undefined;
  first?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type SettingsLocationsQuery = { locations: { pageInfo: { hasNextPage: boolean }, edges: Array<{ node: { id: string, uuid: string, code: string | null, name: string | null, type: string, malePopulation: number | null, femalePopulation: number | null, otherPopulation: number | null, families: number | null, parent: { id: string, uuid: string, code: string | null, name: string | null } | null } | null } | null> } | null };

export type CreateLocationSetMutationVariables = Exact<{
  input: CreateLocationMutationInput;
}>;


export type CreateLocationSetMutation = { createLocation: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateLocationSetMutationVariables = Exact<{
  input: UpdateLocationMutationInput;
}>;


export type UpdateLocationSetMutation = { updateLocation: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteLocationSetMutationVariables = Exact<{
  input: DeleteLocationMutationInput;
}>;


export type DeleteLocationSetMutation = { deleteLocation: { clientMutationId: string | null, internalId: string | null } | null };

export type OpenSearchDashboardsQueryVariables = Exact<{ [key: string]: never; }>;


export type OpenSearchDashboardsQuery = { opensearchDashboard: { edges: Array<{ node: { id: string, uuid: string | null, name: string, url: string, synchDisabled: boolean, dateUpdated: string | null } | null } | null> } | null };

export type UpdateDashboardSetMutationVariables = Exact<{
  input: UpdateOpenSearchDashboardMutationInput;
}>;


export type UpdateDashboardSetMutation = { updateDashboard: { clientMutationId: string | null, internalId: string | null } | null };

export type SettingsPaymentPointsQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsPaymentPointsQuery = { paymentPoint: { edges: Array<{ node: { id: string, uuid: string | null, name: string, location: { id: string, uuid: string, name: string | null, type: string, parent: { id: string, uuid: string, name: string | null } | null }, ppm: { id: string, username: string } | null } | null } | null> } | null };

export type SettingsPaymentPlansQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsPaymentPlansQuery = { paymentPlan: { edges: Array<{ node: { id: string, code: string | null, name: string | null, calculation: string, benefitPlanId: string | null, benefitPlanTypeName: string | null, periodicity: number, dateValidFrom: string, dateValidTo: string | null, jsonExt: string | null } | null } | null> } | null };

export type CalculationRulesQueryVariables = Exact<{ [key: string]: never; }>;


export type CalculationRulesQuery = { calculationRules: { calculationRules: Array<{ uuid: string | null, calculationClassName: string | null, description: string | null, status: string | null } | null> | null } | null };

export type CreatePaymentPointSetMutationVariables = Exact<{
  input: CreatePaymentPointMutationInput;
}>;


export type CreatePaymentPointSetMutation = { createPaymentPoint: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdatePaymentPointSetMutationVariables = Exact<{
  input: UpdatePaymentPointMutationInput;
}>;


export type UpdatePaymentPointSetMutation = { updatePaymentPoint: { clientMutationId: string | null, internalId: string | null } | null };

export type DeletePaymentPointSetMutationVariables = Exact<{
  input: DeletePaymentPointMutationInput;
}>;


export type DeletePaymentPointSetMutation = { deletePaymentPoint: { clientMutationId: string | null, internalId: string | null } | null };

export type CreatePaymentPlanSetMutationVariables = Exact<{
  input: CreatePaymentPlanMutationInput;
}>;


export type CreatePaymentPlanSetMutation = { createPaymentPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdatePaymentPlanSetMutationVariables = Exact<{
  input: UpdatePaymentPlanMutationInput;
}>;


export type UpdatePaymentPlanSetMutation = { updatePaymentPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type DeletePaymentPlanSetMutationVariables = Exact<{
  input: DeletePaymentPlanMutationInput;
}>;


export type DeletePaymentPlanSetMutation = { deletePaymentPlan: { clientMutationId: string | null, internalId: string | null } | null };

export type SettingsTaskGroupsQueryVariables = Exact<{ [key: string]: never; }>;


export type SettingsTaskGroupsQuery = { taskGroup: { edges: Array<{ node: { id: string, uuid: string | null, code: string, completionPolicy: TaskGroupCompletionPolicy, jsonExt: string | null, taskexecutorSet: { edges: Array<{ node: { id: string, user: { id: string, username: string } } | null } | null> } } | null } | null> } | null };

export type CreateTaskGroupSetMutationVariables = Exact<{
  input: CreateTaskGroupMutationInput;
}>;


export type CreateTaskGroupSetMutation = { createTaskGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type UpdateTaskGroupSetMutationVariables = Exact<{
  input: UpdateTaskGroupMutationInput;
}>;


export type UpdateTaskGroupSetMutation = { updateTaskGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteTaskGroupSetMutationVariables = Exact<{
  input: DeleteTaskGroupMutationInput;
}>;


export type DeleteTaskGroupSetMutation = { deleteTaskGroup: { clientMutationId: string | null, internalId: string | null } | null };

export type TaskGroupDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type TaskGroupDetailQuery = { taskGroup: { edges: Array<{ node: { id: string, uuid: string | null, code: string, completionPolicy: TaskGroupCompletionPolicy, jsonExt: string | null, taskexecutorSet: { edges: Array<{ node: { id: string, user: { id: string, username: string, iUser: { otherNames: string, lastName: string, email: string | null } | null } } | null } | null> } } | null } | null> } | null };

export type UserPickQueryVariables = Exact<{
  str?: string | null | undefined;
}>;


export type UserPickQuery = { users: { edges: Array<{ node: { id: string, username: string, iUser: { otherNames: string, lastName: string, email: string | null } | null } | null } | null> } | null };

export type TaskListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  status?: TaskStatus | null | undefined;
  source?: string | null | undefined;
  entityIds?: Array<string | null | undefined> | string | null | undefined;
  search?: string | null | undefined;
}>;


export type TaskListQuery = { task: { totalCount: number | null, edges: Array<{ node: { id: string, uuid: string | null, source: string | null, entityId: string | null, entityString: string | null, status: TaskStatus, businessEvent: string | null, businessStatus: string, businessData: string | null, dateCreated: string | null, userCreated: { username: string }, taskGroup: { id: string, uuid: string | null, code: string } | null } | null } | null> } | null };

export type ResolveTaskMutationVariables = Exact<{
  input: ResolveTaskMutationInput;
}>;


export type ResolveTaskMutation = { resolveTask: { clientMutationId: string | null, internalId: string | null } | null };

export type TaskDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type TaskDetailQuery = { task: { edges: Array<{ node: { id: string, uuid: string | null, source: string | null, entityId: string | null, entityString: string | null, status: TaskStatus, businessEvent: string | null, businessStatus: string, businessData: string | null, dateCreated: string | null, dateUpdated: string | null, userCreated: { username: string }, taskGroup: { id: string, uuid: string | null, code: string } | null } | null } | null> } | null };

export type InvoiceListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  code?: string | null | undefined;
  status?: InvoiceStatus | null | undefined;
}>;


export type InvoiceListQuery = { invoice: { totalCount: number | null, edges: Array<{ node: { id: string, code: string, codeExt: string | null, dateInvoice: string | null, dateDue: string | null, datePayed: string | null, amountTotal: string, currencyCode: string, status: InvoiceStatus, subjectTypeName: string | null, subject: string | null, thirdpartyTypeName: string | null, thirdparty: string | null, paymentReference: string | null } | null } | null> } | null };

export type BillListQueryVariables = Exact<{
  first?: number | null | undefined;
  offset?: number | null | undefined;
  code?: string | null | undefined;
  status?: BillStatus | null | undefined;
}>;


export type BillListQuery = { bill: { totalCount: number | null, edges: Array<{ node: { id: string, code: string, codeExt: string | null, dateBill: string | null, dateDue: string | null, datePayed: string | null, amountTotal: string, currencyCode: string, status: BillStatus, subjectTypeName: string | null, subject: string | null, thirdpartyTypeName: string | null, thirdparty: string | null, paymentReference: string | null } | null } | null> } | null };

export type CreateInvoicePaymentMutationVariables = Exact<{
  input: CreateInvoicePaymentMutationInput;
}>;


export type CreateInvoicePaymentMutation = { createInvoicePayment: { clientMutationId: string | null, internalId: string | null } | null };

export type CreateBillPaymentMutationVariables = Exact<{
  input: CreateBillPaymentMutationInput;
}>;


export type CreateBillPaymentMutation = { createBillPayment: { clientMutationId: string | null, internalId: string | null } | null };

export type BillDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type BillDetailQuery = { bill: { edges: Array<{ node: { id: string, code: string, codeExt: string | null, codeTp: string | null, status: BillStatus, currencyCode: string, currencyTpCode: string, amountNet: string, amountDiscount: string | null, amountTotal: string, dateBill: string | null, dateDue: string | null, datePayed: string | null, note: string | null, terms: string | null, paymentReference: string | null, subjectTypeName: string | null, subject: string | null, thirdpartyTypeName: string | null, thirdparty: string | null, dateCreated: string | null, dateUpdated: string | null, userCreated: { username: string }, userUpdated: { username: string }, lineItemsBill: { totalCount: number | null, edges: Array<{ node: { id: string, code: string, description: string | null, quantity: number, unitPrice: string, discount: string, deduction: string, amountNet: string, amountTotal: string } | null } | null> }, paymentsBill: { totalCount: number | null, edges: Array<{ node: { id: string, codeTp: string | null, codeExt: string | null, codeReceipt: string | null, label: string | null, status: BillPaymentStatus, amountPayed: string | null, fees: string | null, amountReceived: string | null, datePayment: string | null, paymentOrigin: string | null } | null } | null> } } | null } | null> } | null };

export type InvoiceDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type InvoiceDetailQuery = { invoice: { edges: Array<{ node: { id: string, code: string, codeExt: string | null, codeTp: string | null, status: InvoiceStatus, currencyCode: string, currencyTpCode: string, amountNet: string, amountDiscount: string | null, amountTotal: string, dateInvoice: string | null, dateDue: string | null, datePayed: string | null, note: string | null, terms: string | null, paymentReference: string | null, subjectTypeName: string | null, subject: string | null, thirdpartyTypeName: string | null, thirdparty: string | null, dateCreated: string | null, dateUpdated: string | null, userCreated: { username: string }, userUpdated: { username: string }, lineItems: { totalCount: number | null, edges: Array<{ node: { id: string, code: string, description: string | null, quantity: number, unitPrice: string, discount: string, deduction: string, amountNet: string, amountTotal: string } | null } | null> }, payments: { totalCount: number | null, edges: Array<{ node: { id: string, codeTp: string | null, codeExt: string | null, codeReceipt: string | null, label: string | null, status: InvoicePaymentStatus, amountPayed: string | null, fees: string | null, amountReceived: string | null, datePayment: string | null, paymentOrigin: string | null } | null } | null> } } | null } | null> } | null };

export type DeleteBillMutationVariables = Exact<{
  input: DeleteBillMutationInput;
}>;


export type DeleteBillMutation = { deleteBill: { clientMutationId: string | null, internalId: string | null } | null };

export type DeleteInvoiceMutationVariables = Exact<{
  input: DeleteInvoiceMutationInput;
}>;


export type DeleteInvoiceMutation = { deleteInvoice: { clientMutationId: string | null, internalId: string | null } | null };

export type PaymentInvoicesBySubjectQueryVariables = Exact<{
  subject: string;
}>;


export type PaymentInvoicesBySubjectQuery = { paymentInvoice: { edges: Array<{ node: { id: string, codeTp: string | null, codeExt: string | null, codeReceipt: string | null, label: string | null, reconciliationStatus: PaymentInvoiceReconciliationStatus, fees: string | null, amountReceived: string | null, datePayment: string | null, paymentOrigin: string | null, payerRef: string, payerName: string | null } | null } | null> } | null };

export type GlobalSearchQueryVariables = Exact<{
  term: string;
  first?: number | null | undefined;
}>;


export type GlobalSearchQuery = { globalSearch: Array<{ type: string, id: string, uuid: string | null, label: string, sublabel: string | null } | null> | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const MutationLogStatusDocument = new TypedDocumentString(`
    query MutationLogStatus($clientMutationId: String!) {
  mutationLogs(clientMutationId: $clientMutationId) {
    edges {
      node {
        id
        status
        error
        clientMutationId
        clientMutationLabel
        jsonExt
      }
    }
  }
}
    `) as unknown as TypedDocumentString<MutationLogStatusQuery, MutationLogStatusQueryVariables>;
export const TestDeleteDocument = new TypedDocumentString(`
    mutation TestDelete($input: DeleteIndividualMutationInput!) {
  deleteIndividual(input: $input) {
    clientMutationId
  }
}
    `) as unknown as TypedDocumentString<TestDeleteMutation, TestDeleteMutationVariables>;
export const RefreshSessionDocument = new TypedDocumentString(`
    mutation RefreshSession {
  refreshToken {
    refreshExpiresIn
  }
}
    `) as unknown as TypedDocumentString<RefreshSessionMutation, RefreshSessionMutationVariables>;
export const CsrfTokenDocument = new TypedDocumentString(`
    mutation CsrfToken {
  getCsrfToken {
    csrfToken
  }
}
    `) as unknown as TypedDocumentString<CsrfTokenMutation, CsrfTokenMutationVariables>;
export const LoginDocument = new TypedDocumentString(`
    mutation Login($username: String!, $password: String!) {
  tokenAuth(username: $username, password: $password) {
    refreshExpiresIn
  }
}
    `) as unknown as TypedDocumentString<LoginMutation, LoginMutationVariables>;
export const LogoutDocument = new TypedDocumentString(`
    mutation Logout {
  deleteTokenCookie {
    deleted
  }
  deleteRefreshTokenCookie {
    deleted
  }
}
    `) as unknown as TypedDocumentString<LogoutMutation, LogoutMutationVariables>;
export const RequestPasswordResetDocument = new TypedDocumentString(`
    mutation RequestPasswordReset($input: ResetPasswordMutationInput!) {
  resetPassword(input: $input) {
    success
    error
  }
}
    `) as unknown as TypedDocumentString<RequestPasswordResetMutation, RequestPasswordResetMutationVariables>;
export const SetNewPasswordDocument = new TypedDocumentString(`
    mutation SetNewPassword($input: SetPasswordMutationInput!) {
  setPassword(input: $input) {
    success
    error
  }
}
    `) as unknown as TypedDocumentString<SetNewPasswordMutation, SetNewPasswordMutationVariables>;
export const BenefitPlanListDocument = new TypedDocumentString(`
    query BenefitPlanList($first: Int, $offset: Int, $orderBy: [String], $search: String, $type: BenefitPlanType, $validFromGte: DateTime, $validFromLte: DateTime, $validFromGt: DateTime, $validToGte: DateTime, $validToLte: DateTime, $validToLt: DateTime) {
  benefitPlan(
    first: $first
    offset: $offset
    orderBy: $orderBy
    search: $search
    type: $type
    dateValidFrom_Gte: $validFromGte
    dateValidFrom_Lte: $validFromLte
    dateValidFrom_Gt: $validFromGt
    dateValidTo_Gte: $validToGte
    dateValidTo_Lte: $validToLte
    dateValidTo_Lt: $validToLt
    isDeleted: false
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        code
        name
        type
        dateValidFrom
        dateValidTo
        maxBeneficiaries
        institution
        beneficiarySet(status: ACTIVE, isDeleted: false) {
          totalCount
        }
        groupbeneficiarySet(status: ACTIVE, isDeleted: false) {
          totalCount
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BenefitPlanListQuery, BenefitPlanListQueryVariables>;
export const BenefitPlanCountsDocument = new TypedDocumentString(`
    query BenefitPlanCounts($now: DateTime) {
  active: benefitPlan(
    dateValidFrom_Lte: $now
    dateValidTo_Gte: $now
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  upcoming: benefitPlan(dateValidFrom_Gt: $now, isDeleted: false, first: 1) {
    totalCount
  }
  ended: benefitPlan(dateValidTo_Lt: $now, isDeleted: false, first: 1) {
    totalCount
  }
  all: benefitPlan(isDeleted: false, first: 1) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<BenefitPlanCountsQuery, BenefitPlanCountsQueryVariables>;
export const BenefitPlanDetailDocument = new TypedDocumentString(`
    query BenefitPlanDetail($id: ID!) {
  benefitPlan(id: $id, first: 1) {
    edges {
      node {
        id
        uuid
        code
        name
        type
        dateValidFrom
        dateValidTo
        maxBeneficiaries
        ceilingPerBeneficiary
        institution
        description
        dateCreated
        dateUpdated
        hasPaymentPlans
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BenefitPlanDetailQuery, BenefitPlanDetailQueryVariables>;
export const GroupBeneficiaryCountsDocument = new TypedDocumentString(`
    query GroupBeneficiaryCounts($plan: ID!) {
  all: groupBeneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) {
    totalCount
  }
  potential: groupBeneficiary(
    benefitPlan_Id: $plan
    status: POTENTIAL
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  active: groupBeneficiary(
    benefitPlan_Id: $plan
    status: ACTIVE
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  graduated: groupBeneficiary(
    benefitPlan_Id: $plan
    status: GRADUATED
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  suspended: groupBeneficiary(
    benefitPlan_Id: $plan
    status: SUSPENDED
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<GroupBeneficiaryCountsQuery, GroupBeneficiaryCountsQueryVariables>;
export const IndividualBeneficiaryCountsDocument = new TypedDocumentString(`
    query IndividualBeneficiaryCounts($plan: ID!) {
  all: beneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) {
    totalCount
  }
  potential: beneficiary(
    benefitPlan_Id: $plan
    status: POTENTIAL
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  active: beneficiary(
    benefitPlan_Id: $plan
    status: ACTIVE
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  graduated: beneficiary(
    benefitPlan_Id: $plan
    status: GRADUATED
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
  suspended: beneficiary(
    benefitPlan_Id: $plan
    status: SUSPENDED
    isDeleted: false
    first: 1
  ) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<IndividualBeneficiaryCountsQuery, IndividualBeneficiaryCountsQueryVariables>;
export const GroupBeneficiaryListDocument = new TypedDocumentString(`
    query GroupBeneficiaryList($plan: ID!, $first: Int, $offset: Int, $status: GroupBeneficiaryStatus, $code: String, $parentLocation: String, $parentLocationLevel: Int) {
  groupBeneficiary(
    benefitPlan_Id: $plan
    first: $first
    offset: $offset
    status: $status
    group_Code_Icontains: $code
    parentLocation: $parentLocation
    parentLocationLevel: $parentLocationLevel
    isDeleted: false
    orderBy: ["group__code"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        status
        dateValidFrom
        group {
          id
          uuid
          code
          location {
            id
            name
            type
            parent {
              id
              name
              type
            }
          }
          head {
            id
            uuid
            firstName
            lastName
            dob
            sexo
            vulgo
            numDocId
            jsonExt
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GroupBeneficiaryListQuery, GroupBeneficiaryListQueryVariables>;
export const IndividualBeneficiaryListDocument = new TypedDocumentString(`
    query IndividualBeneficiaryList($plan: ID!, $first: Int, $offset: Int, $status: BeneficiaryStatus, $lastName: String, $parentLocation: String, $parentLocationLevel: Int) {
  beneficiary(
    benefitPlan_Id: $plan
    first: $first
    offset: $offset
    status: $status
    individual_LastName_Icontains: $lastName
    parentLocation: $parentLocation
    parentLocationLevel: $parentLocationLevel
    isDeleted: false
    orderBy: ["individual__last_name"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        status
        dateValidFrom
        individual {
          id
          uuid
          firstName
          lastName
          dob
          sexo
          vulgo
          numDocId
          distrito
          jsonExt
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualBeneficiaryListQuery, IndividualBeneficiaryListQueryVariables>;
export const BenefitPlanHistoryDocument = new TypedDocumentString(`
    query BenefitPlanHistory($id: ID!) {
  benefitPlanHistory(id: $id, orderBy: ["-version"], first: 50) {
    edges {
      node {
        id
        version
        name
        maxBeneficiaries
        dateValidFrom
        dateValidTo
        dateUpdated
        userUpdated {
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BenefitPlanHistoryQuery, BenefitPlanHistoryQueryVariables>;
export const CreateBenefitPlanDocument = new TypedDocumentString(`
    mutation CreateBenefitPlan($input: CreateBenefitPlanMutationInput!) {
  createBenefitPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateBenefitPlanMutation, CreateBenefitPlanMutationVariables>;
export const BenefitPlanByMutationDocument = new TypedDocumentString(`
    query BenefitPlanByMutation($clientMutationId: String!) {
  benefitPlan(clientMutationId: $clientMutationId, first: 1) {
    edges {
      node {
        id
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BenefitPlanByMutationQuery, BenefitPlanByMutationQueryVariables>;
export const BenefitPlanCodeDocument = new TypedDocumentString(`
    query BenefitPlanCode($code: String!) {
  benefitPlan(code: $code, isDeleted: false, first: 1) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<BenefitPlanCodeQuery, BenefitPlanCodeQueryVariables>;
export const CreateBeneficiaryDocument = new TypedDocumentString(`
    mutation CreateBeneficiary($input: CreateBeneficiaryMutationInput!) {
  createBeneficiary(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateBeneficiaryMutation, CreateBeneficiaryMutationVariables>;
export const UpdateBeneficiaryDocument = new TypedDocumentString(`
    mutation UpdateBeneficiary($input: UpdateBeneficiaryMutationInput!) {
  updateBeneficiary(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateBeneficiaryMutation, UpdateBeneficiaryMutationVariables>;
export const CreateGroupBeneficiaryDocument = new TypedDocumentString(`
    mutation CreateGroupBeneficiary($input: CreateGroupBeneficiaryMutationInput!) {
  createGroupBeneficiary(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateGroupBeneficiaryMutation, CreateGroupBeneficiaryMutationVariables>;
export const UpdateGroupBeneficiaryDocument = new TypedDocumentString(`
    mutation UpdateGroupBeneficiary($input: UpdateGroupBeneficiaryMutationInput!) {
  updateGroupBeneficiary(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateGroupBeneficiaryMutation, UpdateGroupBeneficiaryMutationVariables>;
export const UpdateBenefitPlanDocument = new TypedDocumentString(`
    mutation UpdateBenefitPlan($input: UpdateBenefitPlanMutationInput!) {
  updateBenefitPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateBenefitPlanMutation, UpdateBenefitPlanMutationVariables>;
export const DeleteBenefitPlanDocument = new TypedDocumentString(`
    mutation DeleteBenefitPlan($input: DeleteBenefitPlanMutationInput!) {
  deleteBenefitPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteBenefitPlanMutation, DeleteBenefitPlanMutationVariables>;
export const CloseBenefitPlanDocument = new TypedDocumentString(`
    mutation CloseBenefitPlan($input: CloseBenefitPlanMutationInput!) {
  closeBenefitPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CloseBenefitPlanMutation, CloseBenefitPlanMutationVariables>;
export const BeneficiaryExportDocument = new TypedDocumentString(`
    query BeneficiaryExport($plan: ID!, $status: BeneficiaryStatus, $lastName: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {
  beneficiaryExport(
    benefitPlan_Id: $plan
    status: $status
    individual_LastName_Icontains: $lastName
    parentLocation: $parentLocation
    parentLocationLevel: $parentLocationLevel
    isDeleted: false
    fields: $fields
    fieldsColumns: $fieldsColumns
  )
}
    `) as unknown as TypedDocumentString<BeneficiaryExportQuery, BeneficiaryExportQueryVariables>;
export const GroupBeneficiaryExportDocument = new TypedDocumentString(`
    query GroupBeneficiaryExport($plan: ID!, $status: GroupBeneficiaryStatus, $code: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {
  groupBeneficiaryExport(
    benefitPlan_Id: $plan
    status: $status
    group_Code_Icontains: $code
    parentLocation: $parentLocation
    parentLocationLevel: $parentLocationLevel
    isDeleted: false
    fields: $fields
    fieldsColumns: $fieldsColumns
  )
}
    `) as unknown as TypedDocumentString<GroupBeneficiaryExportQuery, GroupBeneficiaryExportQueryVariables>;
export const LocationsDocument = new TypedDocumentString(`
    query Locations($type: String, $parentUuid: String) {
  locations(type: $type, parent_Uuid: $parentUuid, orderBy: ["name"]) {
    edges {
      node {
        id
        uuid
        code
        name
        type
      }
    }
  }
}
    `) as unknown as TypedDocumentString<LocationsQuery, LocationsQueryVariables>;
export const TicketLookupsDocument = new TypedDocumentString(`
    query TicketLookups {
  ticketPriorities(ativo: true, orderBy: ["ordem"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
        ordem
      }
    }
  }
  ticketCategories(ativo: true, orderBy: ["nome"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
        parent {
          id
          uuid
        }
      }
    }
  }
  ticketChannels(ativo: true, orderBy: ["nome"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
      }
    }
  }
  ticketFlags(ativo: true, orderBy: ["nome"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketLookupsQuery, TicketLookupsQueryVariables>;
export const TicketListDocument = new TypedDocumentString(`
    query TicketList($first: Int, $offset: Int, $orderBy: [String], $search: String, $statusIn: [TicketStatus], $priorityId: ID, $categoryId: ID, $channelId: ID, $flagsId: ID, $myQueue: Boolean, $involvesChildren: Boolean, $isAnonymous: Boolean, $functionalAreaId: ID, $reporterDistrictId: ID, $attendingStaffId: ID) {
  tickets(
    first: $first
    offset: $offset
    orderBy: $orderBy
    search: $search
    status_In: $statusIn
    priorityId: $priorityId
    categoryId: $categoryId
    channelId: $channelId
    flagsId: $flagsId
    myQueue: $myQueue
    involvesChildren: $involvesChildren
    isAnonymous: $isAnonymous
    functionalAreaId: $functionalAreaId
    reporterDistrictId: $reporterDistrictId
    attendingStaff_Id: $attendingStaffId
  ) {
    totalCount
    edges {
      node {
        id
        code
        title
        description
        status
        dateCreated
        dueDate
        isAnonymous
        reporterName
        reporterFirstName
        reporterLastName
        priority {
          id
          uuid
          codigo
          nome
          ordem
        }
        category {
          id
          uuid
          nome
        }
        channel {
          id
          uuid
          nome
        }
        attendingStaff {
          id
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketListQuery, TicketListQueryVariables>;
export const TicketCountsDocument = new TypedDocumentString(`
    query TicketCounts {
  mine: tickets(myQueue: true, first: 1) {
    totalCount
  }
  received: tickets(status_In: [RECEIVED], first: 1) {
    totalCount
  }
  pending: tickets(status_In: [OPEN, IN_PROGRESS], first: 1) {
    totalCount
  }
  resolved: tickets(status_In: [RESOLVED], first: 1) {
    totalCount
  }
  closed: tickets(status_In: [CLOSED, REJECTED], first: 1) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<TicketCountsQuery, TicketCountsQueryVariables>;
export const TicketDetailDocument = new TypedDocumentString(`
    query TicketDetail($id: ID!) {
  tickets(id: $id, first: 1) {
    edges {
      node {
        id
        code
        title
        description
        status
        resolutionAgreements
        dateCreated
        dateUpdated
        dateOfIncident
        dueDate
        isAnonymous
        involvesChildren
        reporterId
        reporterTypeName
        reporterName
        reporterFirstName
        reporterLastName
        reporterPhone
        reporterIdNumber
        reporterLocality
        reporterDistrict {
          id
          uuid
          name
        }
        reporterNia
        reporterGender
        reporterDob
        reporterOtherContact
        functionalArea {
          id
          name
        }
        admittedBy {
          username
        }
        admissionDate
        rejectionReason
        resolutionDate
        resolvedBy {
          username
        }
        involvedParties {
          edges {
            node {
              id
              nome
            }
          }
        }
        priority {
          id
          uuid
          codigo
          nome
          ordem
        }
        category {
          id
          uuid
          nome
          parent {
            id
            nome
          }
        }
        channel {
          id
          uuid
          nome
        }
        flags {
          id
          uuid
          nome
        }
        attendingStaff {
          id
          username
        }
        userCreated {
          username
        }
        attachmentsCount
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketDetailQuery, TicketDetailQueryVariables>;
export const TicketByMutationDocument = new TypedDocumentString(`
    query TicketByMutation($clientMutationId: String!) {
  tickets(clientMutationId: $clientMutationId, first: 1) {
    edges {
      node {
        id
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketByMutationQuery, TicketByMutationQueryVariables>;
export const TicketCommentsDocument = new TypedDocumentString(`
    query TicketComments($ticket: ID!) {
  comments(ticket_Id: $ticket, orderBy: ["-dateCreated"], first: 100) {
    edges {
      node {
        id
        comment
        isResolution
        dateCreated
        commenterFirstName
        commenterLastName
        userCreated {
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketCommentsQuery, TicketCommentsQueryVariables>;
export const CreateTicketDocument = new TypedDocumentString(`
    mutation CreateTicket($input: CreateTicketMutationInput!) {
  createTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketMutation, CreateTicketMutationVariables>;
export const UpdateTicketDocument = new TypedDocumentString(`
    mutation UpdateTicket($input: UpdateTicketMutationInput!) {
  updateTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketMutation, UpdateTicketMutationVariables>;
export const CreateCommentDocument = new TypedDocumentString(`
    mutation CreateComment($input: CreateCommentMutationInput!) {
  createComment(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateCommentMutation, CreateCommentMutationVariables>;
export const AdmitTicketDocument = new TypedDocumentString(`
    mutation AdmitTicket($input: AdmitTicketMutationInput!) {
  admitTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<AdmitTicketMutation, AdmitTicketMutationVariables>;
export const ResolveTicketDocument = new TypedDocumentString(`
    mutation ResolveTicket($input: ResolveTicketMutationInput!) {
  resolveTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<ResolveTicketMutation, ResolveTicketMutationVariables>;
export const ReopenTicketDocument = new TypedDocumentString(`
    mutation ReopenTicket($input: ReopenTicketMutationInput!) {
  reopenTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<ReopenTicketMutation, ReopenTicketMutationVariables>;
export const RejectTicketDocument = new TypedDocumentString(`
    mutation RejectTicket($input: RejectTicketMutationInput!) {
  rejectTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<RejectTicketMutation, RejectTicketMutationVariables>;
export const FunctionalAreasDocument = new TypedDocumentString(`
    query FunctionalAreas {
  role(first: 100, isBlocked: false) {
    edges {
      node {
        id
        uuid
        name
      }
    }
  }
}
    `) as unknown as TypedDocumentString<FunctionalAreasQuery, FunctionalAreasQueryVariables>;
export const InvolvedPartiesDocument = new TypedDocumentString(`
    query InvolvedParties {
  ticketInvolvedParties(first: 100, ativo: true) {
    edges {
      node {
        id
        codigo
        nome
      }
    }
  }
}
    `) as unknown as TypedDocumentString<InvolvedPartiesQuery, InvolvedPartiesQueryVariables>;
export const TicketAttachmentsDocument = new TypedDocumentString(`
    query TicketAttachments($ticket: ID!) {
  tickets(id: $ticket, first: 1) {
    edges {
      node {
        id
        attachments(first: 100) {
          edges {
            node {
              id
              title
              filename
              mime
              date
              generalType
              url
              predefinedType {
                id
                ticketAttachmentType
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketAttachmentsQuery, TicketAttachmentsQueryVariables>;
export const TicketAttachmentDocumentDocument = new TypedDocumentString(`
    query TicketAttachmentDocument($ticket: ID!, $id: ID!) {
  tickets(id: $ticket, first: 1) {
    edges {
      node {
        id
        attachments(id: $id, first: 1) {
          edges {
            node {
              id
              filename
              mime
              document
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketAttachmentDocumentQuery, TicketAttachmentDocumentQueryVariables>;
export const TicketAttachmentTypesDocument = new TypedDocumentString(`
    query TicketAttachmentTypes {
  ticketAttachmentType(ticketGeneralType: FILE, first: 50) {
    edges {
      node {
        id
        ticketAttachmentType
        validityTo
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketAttachmentTypesQuery, TicketAttachmentTypesQueryVariables>;
export const CreateTicketAttachmentDocument = new TypedDocumentString(`
    mutation CreateTicketAttachment($input: CreateTicketAttachmentMutationInput!) {
  createTicketAttachment(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketAttachmentMutation, CreateTicketAttachmentMutationVariables>;
export const DeleteTicketAttachmentDocument = new TypedDocumentString(`
    mutation DeleteTicketAttachment($input: DeleteTicketAttachmentMutationInput!) {
  deleteTicketAttachment(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketAttachmentMutation, DeleteTicketAttachmentMutationVariables>;
export const DeleteTicketDocument = new TypedDocumentString(`
    mutation DeleteTicket($input: DeleteTicketMutationInput!) {
  deleteTicket(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketMutation, DeleteTicketMutationVariables>;
export const StaffUsersDocument = new TypedDocumentString(`
    query StaffUsers($first: Int, $offset: Int) {
  users(first: $first, offset: $offset, orderBy: ["iUser__last_name"]) {
    totalCount
    edges {
      node {
        id
        username
        iUser {
          otherNames
          lastName
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<StaffUsersQuery, StaffUsersQueryVariables>;
export const GroupListDocument = new TypedDocumentString(`
    query GroupList($first: Int, $offset: Int, $search: String, $orderBy: [String], $sex: String, $parentLocation: String, $parentLocationLevel: Int, $hasChild: Boolean, $isIdProblem: Boolean) {
  group(
    first: $first
    offset: $offset
    search: $search
    orderBy: $orderBy
    sex: $sex
    parentLocation: $parentLocation
    parentLocationLevel: $parentLocationLevel
    hasChild: $hasChild
    isIdProblem: $isIdProblem
    isDeleted: false
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        code
        jsonExt
        location {
          id
          name
          type
          parent {
            id
            name
            type
          }
        }
        head {
          id
          uuid
          firstName
          lastName
          dob
          sexo
          vulgo
          numDocId
          jsonExt
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GroupListQuery, GroupListQueryVariables>;
export const GroupDetailDocument = new TypedDocumentString(`
    query GroupDetail($id: ID!) {
  group(id: $id, first: 1) {
    edges {
      node {
        id
        uuid
        code
        jsonExt
        dateCreated
        dateUpdated
        location {
          id
          uuid
          name
          type
          parent {
            id
            uuid
            name
            type
          }
        }
        head {
          id
          uuid
          firstName
          lastName
          jsonExt
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GroupDetailQuery, GroupDetailQueryVariables>;
export const CreateGroupDocument = new TypedDocumentString(`
    mutation CreateGroup($input: CreateGroupMutationInput!) {
  createGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateGroupMutation, CreateGroupMutationVariables>;
export const UpdateGroupDocument = new TypedDocumentString(`
    mutation UpdateGroup($input: UpdateGroupMutationInput!) {
  updateGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateGroupMutation, UpdateGroupMutationVariables>;
export const DeleteGroupDocument = new TypedDocumentString(`
    mutation DeleteGroup($input: DeleteGroupMutationInput!) {
  deleteGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteGroupMutation, DeleteGroupMutationVariables>;
export const AddIndividualToGroupDocument = new TypedDocumentString(`
    mutation AddIndividualToGroup($input: CreateGroupIndividualMutationInput!) {
  addIndividualToGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<AddIndividualToGroupMutation, AddIndividualToGroupMutationVariables>;
export const EditIndividualInGroupDocument = new TypedDocumentString(`
    mutation EditIndividualInGroup($input: UpdateGroupIndividualMutationInput!) {
  editIndividualInGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<EditIndividualInGroupMutation, EditIndividualInGroupMutationVariables>;
export const RemoveIndividualFromGroupDocument = new TypedDocumentString(`
    mutation RemoveIndividualFromGroup($input: DeleteGroupIndividualMutationInput!) {
  removeIndividualFromGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<RemoveIndividualFromGroupMutation, RemoveIndividualFromGroupMutationVariables>;
export const HomeSummaryDocument = new TypedDocumentString(`
    query HomeSummary {
  dashboardSummary {
    individualsCount
    householdsCount
    openTicketsCount
    pendingPayrollsCount
    monthlyPayments {
      month
      count
      amount
    }
  }
}
    `) as unknown as TypedDocumentString<HomeSummaryQuery, HomeSummaryQueryVariables>;
export const RecentActivityDocument = new TypedDocumentString(`
    query RecentActivity($first: Int) {
  mutationLogs(first: $first, orderBy: ["-requestDateTime"]) {
    edges {
      node {
        id
        clientMutationLabel
        requestDateTime
        status
        user {
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RecentActivityQuery, RecentActivityQueryVariables>;
export const WorkflowsDocument = new TypedDocumentString(`
    query Workflows($group: String) {
  workflow(group: $group) {
    name
    group
  }
}
    `) as unknown as TypedDocumentString<WorkflowsQuery, WorkflowsQueryVariables>;
export const IndividualUploadHistoryDocument = new TypedDocumentString(`
    query IndividualUploadHistory($first: Int, $offset: Int) {
  individualDataUploadHistory(
    first: $first
    offset: $offset
    orderBy: ["-dateCreated"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        workflow
        dateCreated
        jsonExt
        userCreated {
          username
        }
        dataUpload {
          id
          uuid
          sourceName
          sourceType
          status
          error
          dateCreated
          dateUpdated
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualUploadHistoryQuery, IndividualUploadHistoryQueryVariables>;
export const BeneficiaryUploadHistoryDocument = new TypedDocumentString(`
    query BeneficiaryUploadHistory($plan: ID, $first: Int, $offset: Int) {
  beneficiaryDataUploadHistory(
    benefitPlan_Id: $plan
    first: $first
    offset: $offset
    orderBy: ["-dateCreated"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        workflow
        dateCreated
        jsonExt
        userCreated {
          username
        }
        benefitPlan {
          id
          code
          name
        }
        dataUpload {
          id
          uuid
          sourceName
          sourceType
          status
          error
          dateCreated
          dateUpdated
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BeneficiaryUploadHistoryQuery, BeneficiaryUploadHistoryQueryVariables>;
export const IndividualListDocument = new TypedDocumentString(`
    query IndividualList($first: Int, $offset: Int, $search: String, $orderBy: [String], $sex: String, $parentLocation: String, $parentLocationLevel: Int, $isIdProblem: Boolean, $isChild: Boolean, $isDeleted: Boolean = false) {
  individual(
    first: $first
    offset: $offset
    search: $search
    orderBy: $orderBy
    sex: $sex
    parentLocation: $parentLocation
    parentLocationLevel: $parentLocationLevel
    isIdProblem: $isIdProblem
    isChild: $isChild
    isDeleted: $isDeleted
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        firstName
        lastName
        dob
        nib
        jsonExt
        sexo
        vulgo
        numDocId
        distrito
        location {
          id
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualListQuery, IndividualListQueryVariables>;
export const IndividualDetailDocument = new TypedDocumentString(`
    query IndividualDetail($id: ID!) {
  individual(id: $id, first: 1) {
    edges {
      node {
        id
        uuid
        firstName
        lastName
        dob
        nib
        jsonExt
        sexo
        vulgo
        numDocId
        contactoTelefonico
        dateCreated
        dateUpdated
        version
        location {
          id
          uuid
          name
          type
          parent {
            id
            uuid
            name
            type
            parent {
              id
              uuid
              name
              type
            }
          }
        }
        groupindividuals {
          edges {
            node {
              id
              role
              recipientType
              group {
                id
                uuid
                code
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualDetailQuery, IndividualDetailQueryVariables>;
export const IndividualByMutationDocument = new TypedDocumentString(`
    query IndividualByMutation($clientMutationId: String!) {
  individual(clientMutationId: $clientMutationId, first: 1) {
    edges {
      node {
        id
        uuid
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualByMutationQuery, IndividualByMutationQueryVariables>;
export const IndividualHistoryDocument = new TypedDocumentString(`
    query IndividualHistory($id: ID!, $first: Int) {
  individualHistory(id: $id, first: $first, orderBy: ["-version"]) {
    edges {
      node {
        historyId
        version
        dateUpdated
        firstName
        lastName
        userUpdated {
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualHistoryQuery, IndividualHistoryQueryVariables>;
export const GroupMembersDocument = new TypedDocumentString(`
    query GroupMembers($groupId: ID!) {
  groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {
    totalCount
    edges {
      node {
        id
        uuid
        role
        recipientType
        jsonExt
        individual {
          id
          uuid
          firstName
          lastName
          dob
          sexo
          jsonExt
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GroupMembersQuery, GroupMembersQueryVariables>;
export const CreateIndividualDocument = new TypedDocumentString(`
    mutation CreateIndividual($input: CreateIndividualMutationInput!) {
  createIndividual(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateIndividualMutation, CreateIndividualMutationVariables>;
export const UpdateIndividualDocument = new TypedDocumentString(`
    mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {
  updateIndividual(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateIndividualMutation, UpdateIndividualMutationVariables>;
export const DeleteIndividualDocument = new TypedDocumentString(`
    mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {
  deleteIndividual(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteIndividualMutation, DeleteIndividualMutationVariables>;
export const DuplicateCandidatesDocument = new TypedDocumentString(`
    query DuplicateCandidates($lastName: String, $dob: Date) {
  individual(lastName_Iexact: $lastName, dob: $dob, first: 3, isDeleted: false) {
    edges {
      node {
        id
        uuid
        firstName
        lastName
        dob
        location {
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<DuplicateCandidatesQuery, DuplicateCandidatesQueryVariables>;
export const UndoDeleteIndividualDocument = new TypedDocumentString(`
    mutation UndoDeleteIndividual($input: UndoDeleteIndividualMutationInput!) {
  undoDeleteIndividual(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UndoDeleteIndividualMutation, UndoDeleteIndividualMutationVariables>;
export const UploadPlansDocument = new TypedDocumentString(`
    query UploadPlans {
  benefitPlan(first: 100, isDeleted: false, orderBy: ["name"]) {
    edges {
      node {
        id
        code
        name
      }
    }
  }
}
    `) as unknown as TypedDocumentString<UploadPlansQuery, UploadPlansQueryVariables>;
export const UploadPayrollsDocument = new TypedDocumentString(`
    query UploadPayrolls {
  payroll(first: 100, isDeleted: false, orderBy: ["-dateCreated"]) {
    edges {
      node {
        id
        uuid
        name
        status
      }
    }
  }
}
    `) as unknown as TypedDocumentString<UploadPayrollsQuery, UploadPayrollsQueryVariables>;
export const PayrollListDocument = new TypedDocumentString(`
    query PayrollList($first: Int, $offset: Int, $orderBy: [String], $search: String, $statusIn: [PayrollStatus], $cycle: ID, $plan: ID, $method: String) {
  payroll(
    first: $first
    offset: $offset
    orderBy: $orderBy
    name_Icontains: $search
    status_In: $statusIn
    paymentCycle_Id: $cycle
    paymentPlan_Id: $plan
    paymentMethod: $method
    isDeleted: false
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        name
        status
        paymentMethod
        paymentDate
        dateCreated
        benefitPlanNameCode
        paymentCycle {
          id
          code
        }
        paymentPlan {
          id
          name
        }
        bistpSummary {
          total
          reconciled
          rejected
          pending
          skippedNib
          sendFailed
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PayrollListQuery, PayrollListQueryVariables>;
export const PayrollCountsDocument = new TypedDocumentString(`
    query PayrollCounts {
  pending: payroll(status_In: [PENDING_APPROVAL], isDeleted: false, first: 1) {
    totalCount
  }
  approved: payroll(status_In: [APPROVE_FOR_PAYMENT], isDeleted: false, first: 1) {
    totalCount
  }
  reconciled: payroll(status_In: [RECONCILED], isDeleted: false, first: 1) {
    totalCount
  }
  rejected: payroll(status_In: [REJECTED], isDeleted: false, first: 1) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<PayrollCountsQuery, PayrollCountsQueryVariables>;
export const PayrollFilterOptionsDocument = new TypedDocumentString(`
    query PayrollFilterOptions {
  paymentCycle(first: 100, orderBy: ["-startDate"], isDeleted: false) {
    edges {
      node {
        id
        uuid
        code
        startDate
        endDate
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PayrollFilterOptionsQuery, PayrollFilterOptionsQueryVariables>;
export const PayrollDetailDocument = new TypedDocumentString(`
    query PayrollDetail($id: ID!) {
  payroll(id: $id, first: 1) {
    edges {
      node {
        id
        uuid
        name
        status
        paymentMethod
        paymentDate
        dateCreated
        dateUpdated
        dateValidFrom
        dateValidTo
        benefitPlanNameCode
        userCreated {
          username
        }
        paymentCycle {
          id
          code
          startDate
          endDate
        }
        paymentPlan {
          id
          name
          code
        }
        paymentPoint {
          id
          name
          location {
            id
            name
          }
        }
        bistpSummary {
          total
          reconciled
          rejected
          pending
          skippedNib
          sendFailed
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PayrollDetailQuery, PayrollDetailQueryVariables>;
export const PayrollSummaryDocument = new TypedDocumentString(`
    query PayrollSummary($payrollId: String!) {
  benefitsSummary(payrollId: $payrollId) {
    totalAmountDue
    totalAmountReceived
  }
}
    `) as unknown as TypedDocumentString<PayrollSummaryQuery, PayrollSummaryQueryVariables>;
export const PayrollBenefitsDocument = new TypedDocumentString(`
    query PayrollBenefits($payroll: UUID!, $first: Int, $offset: Int, $statusIn: [BenefitConsumptionStatus], $lastName: String) {
  benefitConsumptionByPayroll(
    payrollUuid: $payroll
    first: $first
    offset: $offset
    status_In: $statusIn
    individual_LastName_Icontains: $lastName
    isDeleted: false
  ) {
    totalCount
    edges {
      node {
        id
        code
        amount
        status
        receipt
        paymentDate
        jsonExt
        nia
        beneficiaryStatus
        individual {
          id
          uuid
          firstName
          lastName
          dob
          vulgo
          distrito
          numDocId
          nib
          jsonExt
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PayrollBenefitsQuery, PayrollBenefitsQueryVariables>;
export const RejectPayrollDocument = new TypedDocumentString(`
    mutation RejectPayroll($input: RejectPayrollMutationInput!) {
  rejectPayroll(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<RejectPayrollMutation, RejectPayrollMutationVariables>;
export const ClosePayrollDocument = new TypedDocumentString(`
    mutation ClosePayroll($input: ClosePayrollMutationInput!) {
  closePayroll(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<ClosePayrollMutation, ClosePayrollMutationVariables>;
export const PaymentCycleListDocument = new TypedDocumentString(`
    query PaymentCycleList($first: Int, $offset: Int, $search: String, $status: PaymentCycleStatus) {
  paymentCycle(
    first: $first
    offset: $offset
    code_Icontains: $search
    status: $status
    isDeleted: false
    orderBy: ["-startDate"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        code
        startDate
        endDate
        status
        dateCreated
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PaymentCycleListQuery, PaymentCycleListQueryVariables>;
export const PayrollFormOptionsDocument = new TypedDocumentString(`
    query PayrollFormOptions($benefitPlanId: String) {
  paymentPlan(benefitPlanId: $benefitPlanId, isDeleted: false, first: 50) {
    edges {
      node {
        id
        code
        name
        benefitPlanId
        periodicity
      }
    }
  }
  paymentPoint(isDeleted: false, first: 100) {
    edges {
      node {
        id
        name
        location {
          id
          name
        }
      }
    }
  }
  paymentCycle(first: 50, orderBy: ["-startDate"], isDeleted: false) {
    edges {
      node {
        id
        code
        startDate
        endDate
        status
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PayrollFormOptionsQuery, PayrollFormOptionsQueryVariables>;
export const CreatePayrollDocument = new TypedDocumentString(`
    mutation CreatePayroll($input: CreatePayrollMutationInput!) {
  createPayroll(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreatePayrollMutation, CreatePayrollMutationVariables>;
export const UpdatePayrollPaymentDateDocument = new TypedDocumentString(`
    mutation UpdatePayrollPaymentDate($input: UpdatePayrollPaymentDateMutationInput!) {
  updatePayrollPaymentDate(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdatePayrollPaymentDateMutation, UpdatePayrollPaymentDateMutationVariables>;
export const MakePaymentForPayrollDocument = new TypedDocumentString(`
    mutation MakePaymentForPayroll($input: MakePaymentForPayrollMutationInput!) {
  makePaymentForPayroll(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<MakePaymentForPayrollMutation, MakePaymentForPayrollMutationVariables>;
export const ReconciliationUploadsDocument = new TypedDocumentString(`
    query ReconciliationUploads($payroll: ID, $first: Int, $offset: Int) {
  csvReconciliationUpload(
    payroll_Id: $payroll
    first: $first
    offset: $offset
    orderBy: ["-dateCreated"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        fileName
        status
        error
        jsonExt
        dateCreated
        userCreated {
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ReconciliationUploadsQuery, ReconciliationUploadsQueryVariables>;
export const CreatePaymentCycleDocument = new TypedDocumentString(`
    mutation CreatePaymentCycle($input: CreatePaymentCycleMutationInput!) {
  createPaymentCycle(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreatePaymentCycleMutation, CreatePaymentCycleMutationVariables>;
export const UpdatePaymentCycleDocument = new TypedDocumentString(`
    mutation UpdatePaymentCycle($input: UpdatePaymentCycleMutationInput!) {
  updatePaymentCycle(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdatePaymentCycleMutation, UpdatePaymentCycleMutationVariables>;
export const DeletePayrollDocument = new TypedDocumentString(`
    mutation DeletePayroll($input: DeletePayrollMutationInput!) {
  deletePayroll(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeletePayrollMutation, DeletePayrollMutationVariables>;
export const PepLookupsDocument = new TypedDocumentString(`
    query PepLookups {
  modulosPep(ativo: true, orderBy: ["ordem"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
        ordem
      }
    }
  }
  tiposEncaminhamento(ativo: true, orderBy: ["nome"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PepLookupsQuery, PepLookupsQueryVariables>;
export const SessaoListDocument = new TypedDocumentString(`
    query SessaoList($first: Int, $offset: Int, $codigo: String, $distritoId: ID, $moduloId: ID, $status: SessaoPEPStatus) {
  sessoesPep(
    first: $first
    offset: $offset
    codigoSessao_Icontains: $codigo
    distritoId: $distritoId
    moduloId: $moduloId
    status: $status
    orderBy: ["-dataSessao"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        codigoSessao
        dataSessao
        horaSessao
        zona
        numeroFamilias
        temSupervisao
        status
        distrito {
          id
          name
        }
        modulo {
          id
          codigo
          nome
        }
        grupoFamilia {
          id
          codigo
          nome
        }
        tecnicosFormadores {
          id
          username
        }
        presencas(first: 1) {
          totalCount
        }
        execucao {
          id
        }
        supervisoes(first: 1) {
          totalCount
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SessaoListQuery, SessaoListQueryVariables>;
export const SessaoDetailDocument = new TypedDocumentString(`
    query SessaoDetail($id: ID!) {
  sessaoPep(id: $id) {
    id
    uuid
    codigoSessao
    dataPlanejamento
    dataSessao
    horaSessao
    diaSemana
    zona
    numeroFamilias
    tempoDeslocamento
    temSupervisao
    status
    feedbackDocumentacao
    observacoes
    mesModuloAnterior
    distrito {
      id
      uuid
      name
    }
    modulo {
      id
      codigo
      nome
    }
    grupoFamilia {
      id
      codigo
      nome
      numeroFamilias
      localidade {
        id
        name
      }
    }
    coordenadorDistrital {
      id
      username
    }
    tecnicoSocial {
      id
      username
    }
    tecnicosFormadores {
      id
      username
    }
    presencas(first: 100) {
      totalCount
      edges {
        node {
          id
          familiaId
          nomeFamilia
          estado
          codigoEncaminhamento
          observacoes
          tipoEncaminhamento {
            id
            nome
          }
        }
      }
    }
    execucao {
      id
      dataExecucao
      numeroCuidadores
      necessitaEncaminhamento
      observacoes
      formador {
        username
      }
      localidade {
        name
      }
      supervisor {
        username
      }
      praticasPositivas
      outrasPraticasPositivas
      desafiosTransmissao
      outrosDesafios
      autoAvaliacaoPontosFortes
      autoAvaliacaoPontosAtencao
      avaliacaoMetodologia
    }
    supervisoes(first: 20) {
      edges {
        node {
          id
          dataSupervisao
          numeroParticipantes
          necessitaEncaminhamento
          feedbackPontosFortes
          feedbackDesafios
          compromissoFormador
          supervisor {
            username
          }
          formador {
            username
          }
          localidade {
            name
          }
          identificadorGrupo
          dataModuloAnterior
          observacoes
          praticasPositivasEstrategias
          desafiosTransmissao
          autoAvaliacaoPontosFortes
          autoAvaliacaoPontosAtencao
          metodologiaPassos
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SessaoDetailQuery, SessaoDetailQueryVariables>;
export const GrupoFamiliarListDocument = new TypedDocumentString(`
    query GrupoFamiliarList($first: Int, $offset: Int, $search: String, $distritoId: String, $ativo: Boolean) {
  gruposFamiliares(
    first: $first
    offset: $offset
    nome_Icontains: $search
    distritoId: $distritoId
    ativo: $ativo
    orderBy: ["codigo"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        numeroFamilias
        ativo
        distrito {
          id
          name
        }
        localidade {
          id
          name
        }
        sessaopepSet(first: 1) {
          totalCount
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GrupoFamiliarListQuery, GrupoFamiliarListQueryVariables>;
export const EncaminhamentoListDocument = new TypedDocumentString(`
    query EncaminhamentoList($first: Int, $offset: Int, $search: String, $status: EncaminhamentoSessaoStatus) {
  encaminhamentosSessao(
    first: $first
    offset: $offset
    nomeFamilia_Icontains: $search
    status: $status
    orderBy: ["-dataEncaminhamento"]
  ) {
    totalCount
    edges {
      node {
        id
        codigoEncaminhamento
        nomeFamilia
        familiaId
        descricao
        status
        dataEncaminhamento
        dataConclusao
        tipoEncaminhamento {
          id
          nome
        }
        tecnicoResponsavel {
          id
          username
        }
        observacoes
        sessao {
          id
          codigoSessao
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<EncaminhamentoListQuery, EncaminhamentoListQueryVariables>;
export const RelatoriosDistritaisDocument = new TypedDocumentString(`
    query RelatoriosDistritais($first: Int, $offset: Int, $ano: Int) {
  relatoriosDistritais(
    first: $first
    offset: $offset
    ano: $ano
    orderBy: ["-periodoInicio"]
  ) {
    totalCount
    edges {
      node {
        id
        periodo
        ano
        periodoInicio
        periodoFim
        numeroSessoesConduzidas
        numeroSessoesEsperadas
        numeroFamiliasPresentes
        numeroFamiliasEsperadas
        percentualSessoes
        percentualFamilias
        numeroLocalidadesAtendidas
        numeroFamiliasAtendidas
        numeroTecnicosFormadores
        numeroFamiliasMigraram
        numeroSessoesPerdidas
        observacoes
        dadosTecnicos
        dadosEncaminhamentos
        distrito {
          id
          uuid
          name
        }
        coordenadorDistrital {
          id
          username
        }
        tecnicoAdministrativo {
          id
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RelatoriosDistritaisQuery, RelatoriosDistritaisQueryVariables>;
export const RoteirosDocument = new TypedDocumentString(`
    query Roteiros($first: Int, $offset: Int) {
  roteirosReuniaoBimestral(
    first: $first
    offset: $offset
    orderBy: ["-dataReuniao"]
  ) {
    totalCount
    edges {
      node {
        id
        dataReuniao
        horario
        principaisDesafios
        oportunidadesMelhoria
        apreciacaoRelatorios
        planoAcao
        proximaReuniao
        dataProximaReuniao
        participantes
        participantesManuais
        resumoDaAgenda
        coordenadorNacional {
          id
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RoteirosQuery, RoteirosQueryVariables>;
export const RelatoriosSupervisaoDocument = new TypedDocumentString(`
    query RelatoriosSupervisao($first: Int, $offset: Int, $ano: Int) {
  relatoriosSupervisaoBimestral(
    first: $first
    offset: $offset
    ano: $ano
    orderBy: ["-ano"]
  ) {
    totalCount
    edges {
      node {
        id
        periodo
        ano
        numeroSessoes
        numeroTecnicosFormadores
        observacoes
        supervisores
        avaliacoesTecnicos
        sessoesPep
        modulosDificuldade
        distrito {
          id
          uuid
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RelatoriosSupervisaoQuery, RelatoriosSupervisaoQueryVariables>;
export const PepUsersDocument = new TypedDocumentString(`
    query PepUsers($first: Int, $offset: Int) {
  users(first: $first, offset: $offset, orderBy: ["iUser__last_name"]) {
    totalCount
    edges {
      node {
        id
        username
        iUser {
          otherNames
          lastName
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PepUsersQuery, PepUsersQueryVariables>;
export const CreateSessaoPepDocument = new TypedDocumentString(`
    mutation CreateSessaoPep($input: CreateSessaoPEPMutationInput!) {
  createSessaoPep(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateSessaoPepMutation, CreateSessaoPepMutationVariables>;
export const CreatePresencaSessaoDocument = new TypedDocumentString(`
    mutation CreatePresencaSessao($input: CreatePresencaSessaoMutationInput!) {
  createPresencaSessao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreatePresencaSessaoMutation, CreatePresencaSessaoMutationVariables>;
export const RegistrarPresencasBatchDocument = new TypedDocumentString(`
    mutation RegistrarPresencasBatch($input: RegistrarPresencasBatchMutationInput!) {
  registrarPresencasBatch(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<RegistrarPresencasBatchMutation, RegistrarPresencasBatchMutationVariables>;
export const CreateExecucaoSessaoDocument = new TypedDocumentString(`
    mutation CreateExecucaoSessao($input: CreateExecucaoSessaoMutationInput!) {
  createExecucaoSessao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateExecucaoSessaoMutation, CreateExecucaoSessaoMutationVariables>;
export const CreateSupervisaoSessaoDocument = new TypedDocumentString(`
    mutation CreateSupervisaoSessao($input: CreateSupervisaoSessaoMutationInput!) {
  createSupervisaoSessao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateSupervisaoSessaoMutation, CreateSupervisaoSessaoMutationVariables>;
export const CreateEncaminhamentoDocument = new TypedDocumentString(`
    mutation CreateEncaminhamento($input: CreateEncaminhamentoMutationInput!) {
  createEncaminhamento(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateEncaminhamentoMutation, CreateEncaminhamentoMutationVariables>;
export const UpdateEncaminhamentoDocument = new TypedDocumentString(`
    mutation UpdateEncaminhamento($input: UpdateEncaminhamentoMutationInput!) {
  updateEncaminhamento(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateEncaminhamentoMutation, UpdateEncaminhamentoMutationVariables>;
export const CreateRelatorioDistritalDocument = new TypedDocumentString(`
    mutation CreateRelatorioDistrital($input: CreateRelatorioDistritalMutationInput!) {
  createRelatorioDistrital(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateRelatorioDistritalMutation, CreateRelatorioDistritalMutationVariables>;
export const UpdateRelatorioDistritalDocument = new TypedDocumentString(`
    mutation UpdateRelatorioDistrital($input: UpdateRelatorioDistritalMutationInput!) {
  updateRelatorioDistrital(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateRelatorioDistritalMutation, UpdateRelatorioDistritalMutationVariables>;
export const CreateRelatorioSupervisaoDocument = new TypedDocumentString(`
    mutation CreateRelatorioSupervisao($input: CreateRelatorioSupervisaoMutationInput!) {
  createRelatorioSupervisao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateRelatorioSupervisaoMutation, CreateRelatorioSupervisaoMutationVariables>;
export const UpdateRelatorioSupervisaoDocument = new TypedDocumentString(`
    mutation UpdateRelatorioSupervisao($input: UpdateRelatorioSupervisaoMutationInput!) {
  updateRelatorioSupervisao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateRelatorioSupervisaoMutation, UpdateRelatorioSupervisaoMutationVariables>;
export const CreateRoteiroReuniaoDocument = new TypedDocumentString(`
    mutation CreateRoteiroReuniao($input: CreateRoteiroReuniaoMutationInput!) {
  createRoteiroReuniao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateRoteiroReuniaoMutation, CreateRoteiroReuniaoMutationVariables>;
export const UpdateRoteiroReuniaoDocument = new TypedDocumentString(`
    mutation UpdateRoteiroReuniao($input: UpdateRoteiroReuniaoMutationInput!) {
  updateRoteiroReuniao(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateRoteiroReuniaoMutation, UpdateRoteiroReuniaoMutationVariables>;
export const CreateGrupoFamiliarDocument = new TypedDocumentString(`
    mutation CreateGrupoFamiliar($input: CreateGrupoFamiliarMutationInput!) {
  createGrupoFamiliar(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateGrupoFamiliarMutation, CreateGrupoFamiliarMutationVariables>;
export const UpdateGrupoFamiliarDocument = new TypedDocumentString(`
    mutation UpdateGrupoFamiliar($input: UpdateGrupoFamiliarMutationInput!) {
  updateGrupoFamiliar(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateGrupoFamiliarMutation, UpdateGrupoFamiliarMutationVariables>;
export const DeleteGrupoFamiliarDocument = new TypedDocumentString(`
    mutation DeleteGrupoFamiliar($input: DeleteGrupoFamiliarMutationInput!) {
  deleteGrupoFamiliar(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteGrupoFamiliarMutation, DeleteGrupoFamiliarMutationVariables>;
export const UpdateSessaoPepDocument = new TypedDocumentString(`
    mutation UpdateSessaoPep($input: UpdateSessaoPEPMutationInput!) {
  updateSessaoPep(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateSessaoPepMutation, UpdateSessaoPepMutationVariables>;
export const DeleteSessaoPepDocument = new TypedDocumentString(`
    mutation DeleteSessaoPep($input: DeleteSessaoPEPMutationInput!) {
  deleteSessaoPep(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteSessaoPepMutation, DeleteSessaoPepMutationVariables>;
export const PresencasListDocument = new TypedDocumentString(`
    query PresencasList($first: Int, $offset: Int, $search: String, $estado: PresencaSessaoEstado) {
  presencasSessao(
    first: $first
    offset: $offset
    nomeFamilia_Icontains: $search
    estado: $estado
  ) {
    totalCount
    edges {
      node {
        id
        familiaId
        nomeFamilia
        estado
        codigoEncaminhamento
        observacoes
        tipoEncaminhamento {
          nome
        }
        sessao {
          id
          codigoSessao
          dataSessao
          distrito {
            name
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PresencasListQuery, PresencasListQueryVariables>;
export const ExecucoesListDocument = new TypedDocumentString(`
    query ExecucoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {
  execucoesSessao(
    first: $first
    offset: $offset
    necessitaEncaminhamento: $encaminhamento
    orderBy: ["-dataExecucao"]
  ) {
    totalCount
    edges {
      node {
        id
        dataExecucao
        numeroCuidadores
        necessitaEncaminhamento
        observacoes
        formador {
          username
        }
        localidade {
          name
        }
        supervisor {
          username
        }
        praticasPositivas
        outrasPraticasPositivas
        desafiosTransmissao
        outrosDesafios
        autoAvaliacaoPontosFortes
        autoAvaliacaoPontosAtencao
        avaliacaoMetodologia
        sessao {
          id
          codigoSessao
          distrito {
            name
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ExecucoesListQuery, ExecucoesListQueryVariables>;
export const SupervisoesListDocument = new TypedDocumentString(`
    query SupervisoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {
  supervisoesSessao(
    first: $first
    offset: $offset
    necessitaEncaminhamento: $encaminhamento
    orderBy: ["-dataSupervisao"]
  ) {
    totalCount
    edges {
      node {
        id
        dataSupervisao
        numeroParticipantes
        necessitaEncaminhamento
        feedbackPontosFortes
        feedbackDesafios
        compromissoFormador
        supervisor {
          username
        }
        formador {
          username
        }
        localidade {
          name
        }
        identificadorGrupo
        dataModuloAnterior
        observacoes
        praticasPositivasEstrategias
        desafiosTransmissao
        autoAvaliacaoPontosFortes
        autoAvaliacaoPontosAtencao
        metodologiaPassos
        sessao {
          id
          codigoSessao
          distrito {
            name
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SupervisoesListQuery, SupervisoesListQueryVariables>;
export const PepFamilyHeadDocument = new TypedDocumentString(`
    query PepFamilyHead($id: ID) {
  individual(id: $id, first: 1) {
    edges {
      node {
        uuid
        firstName
        lastName
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PepFamilyHeadQuery, PepFamilyHeadQueryVariables>;
export const PepFamilyGroupHeadDocument = new TypedDocumentString(`
    query PepFamilyGroupHead($id: ID) {
  group(id: $id, first: 1) {
    edges {
      node {
        uuid
        code
        head {
          firstName
          lastName
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PepFamilyGroupHeadQuery, PepFamilyGroupHeadQueryVariables>;
export const GrupoFamiliarDetailDocument = new TypedDocumentString(`
    query GrupoFamiliarDetail($codigo: String, $sFirst: Int, $sOffset: Int) {
  gruposFamiliares(codigo: $codigo, first: 1) {
    edges {
      node {
        id
        uuid
        codigo
        nome
        numeroFamilias
        ativo
        distrito {
          id
          uuid
          name
        }
        localidade {
          id
          name
        }
        sessaopepSet(first: $sFirst, offset: $sOffset) {
          totalCount
          edges {
            node {
              id
              uuid
              codigoSessao
              dataSessao
              status
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GrupoFamiliarDetailQuery, GrupoFamiliarDetailQueryVariables>;
export const GrupoFamiliarMembrosDocument = new TypedDocumentString(`
    query GrupoFamiliarMembros($codigo: String, $ativos: Boolean, $search: String, $first: Int = 100, $offset: Int = 0) {
  gruposFamiliares(codigo: $codigo, first: 1) {
    edges {
      node {
        id
        membros(first: $first, offset: $offset, ativos: $ativos, search: $search) {
          totalCount
          edges {
            node {
              id
              uuid
              dataEntrada
              dataSaida
              observacoes
              agregado {
                id
                uuid
                code
                head {
                  id
                  uuid
                  firstName
                  lastName
                }
                location {
                  name
                }
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GrupoFamiliarMembrosQuery, GrupoFamiliarMembrosQueryVariables>;
export const GruposDoAgregadoDocument = new TypedDocumentString(`
    query GruposDoAgregado($agregadoId: String) {
  gruposFamiliares(agregadoId: $agregadoId, first: 5) {
    edges {
      node {
        id
        codigo
        nome
      }
    }
  }
}
    `) as unknown as TypedDocumentString<GruposDoAgregadoQuery, GruposDoAgregadoQueryVariables>;
export const AdicionarFamiliasGrupoDocument = new TypedDocumentString(`
    mutation AdicionarFamiliasGrupo($input: AdicionarFamiliasGrupoMutationInput!) {
  adicionarFamiliasGrupo(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<AdicionarFamiliasGrupoMutation, AdicionarFamiliasGrupoMutationVariables>;
export const RemoverFamiliaGrupoDocument = new TypedDocumentString(`
    mutation RemoverFamiliaGrupo($input: RemoverFamiliaGrupoMutationInput!) {
  removerFamiliaGrupo(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<RemoverFamiliaGrupoMutation, RemoverFamiliaGrupoMutationVariables>;
export const ChangeMyPasswordDocument = new TypedDocumentString(`
    mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {
  changePassword(input: $input) {
    clientMutationId
  }
}
    `) as unknown as TypedDocumentString<ChangeMyPasswordMutation, ChangeMyPasswordMutationVariables>;
export const RegistryIndicatorsDocument = new TypedDocumentString(`
    query RegistryIndicators($loc: String, $level: Int) {
  individuals: individual(
    first: 1
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
  women: individual(
    first: 1
    sex: "F"
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
  children: individual(
    first: 1
    isChild: true
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
  idProblems: individual(
    first: 1
    isIdProblem: true
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
  groups: group(
    first: 1
    isDeleted: false
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
  groupsWithChild: group(
    first: 1
    isDeleted: false
    hasChild: true
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
  groupIdProblems: group(
    first: 1
    isDeleted: false
    isIdProblem: true
    parentLocation: $loc
    parentLocationLevel: $level
  ) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<RegistryIndicatorsQuery, RegistryIndicatorsQueryVariables>;
export const InvoiceCountsDocument = new TypedDocumentString(`
    query InvoiceCounts {
  draft: invoice(status: A_0, isDeleted: false, first: 1) {
    totalCount
  }
  validated: invoice(status: A_1, isDeleted: false, first: 1) {
    totalCount
  }
  paid: invoice(status: A_2, isDeleted: false, first: 1) {
    totalCount
  }
  unpaid: invoice(status: A_6, isDeleted: false, first: 1) {
    totalCount
  }
  reconciled: invoice(status: A_7, isDeleted: false, first: 1) {
    totalCount
  }
  cancelled: invoice(status: A_3, isDeleted: false, first: 1) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<InvoiceCountsQuery, InvoiceCountsQueryVariables>;
export const RoleListDocument = new TypedDocumentString(`
    query RoleList($first: Int, $offset: Int, $str: String, $isBlocked: Boolean, $isSystem: Boolean) {
  role(
    first: $first
    offset: $offset
    str: $str
    isBlocked: $isBlocked
    isSystem: $isSystem
    orderBy: ["name"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        name
        altLanguage
        isSystem
        isBlocked
        validityFrom
        rights(first: 1) {
          totalCount
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RoleListQuery, RoleListQueryVariables>;
export const RoleDetailDocument = new TypedDocumentString(`
    query RoleDetail($uuid: String!) {
  role(uuid: $uuid, first: 1) {
    edges {
      node {
        id
        uuid
        name
        altLanguage
        isSystem
        isBlocked
        validityFrom
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RoleDetailQuery, RoleDetailQueryVariables>;
export const ModulesPermissionsDocument = new TypedDocumentString(`
    query ModulesPermissions {
  modulesPermissions {
    modulePermsList {
      moduleName
      permissions {
        permsName
        permsValue
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ModulesPermissionsQuery, ModulesPermissionsQueryVariables>;
export const CreateRoleDocument = new TypedDocumentString(`
    mutation CreateRole($input: CreateRoleMutationInput!) {
  createRole(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateRoleMutation, CreateRoleMutationVariables>;
export const UpdateRoleDocument = new TypedDocumentString(`
    mutation UpdateRole($input: UpdateRoleMutationInput!) {
  updateRole(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateRoleMutation, UpdateRoleMutationVariables>;
export const DuplicateRoleDocument = new TypedDocumentString(`
    mutation DuplicateRole($input: DuplicateRoleMutationInput!) {
  duplicateRole(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DuplicateRoleMutation, DuplicateRoleMutationVariables>;
export const DeleteRoleDocument = new TypedDocumentString(`
    mutation DeleteRole($input: DeleteRoleMutationInput!) {
  deleteRole(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteRoleMutation, DeleteRoleMutationVariables>;
export const RoleRightsDocument = new TypedDocumentString(`
    query RoleRights($uuid: String!, $first: Int, $offset: Int) {
  roleRight(role_Uuid: $uuid, first: $first, offset: $offset) {
    totalCount
    edges {
      node {
        rightId
      }
    }
  }
}
    `) as unknown as TypedDocumentString<RoleRightsQuery, RoleRightsQueryVariables>;
export const UserListDocument = new TypedDocumentString(`
    query UserList($first: Int, $offset: Int, $str: String, $roleId: Int, $districtId: Int, $showDeleted: Boolean) {
  users(
    first: $first
    offset: $offset
    str: $str
    roleId: $roleId
    districtId: $districtId
    showDeleted: $showDeleted
    orderBy: ["iUser__last_name"]
  ) {
    totalCount
    edges {
      node {
        id
        username
        iUser {
          id
          otherNames
          lastName
          email
          phone
          lastLogin
          languageId
          roles {
            id
            name
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<UserListQuery, UserListQueryVariables>;
export const UserDetailDocument = new TypedDocumentString(`
    query UserDetail($id: ID!) {
  users(id: $id, first: 1) {
    edges {
      node {
        id
        username
        iUser {
          id
          otherNames
          lastName
          email
          phone
          lastLogin
          languageId
          roles {
            id
            name
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<UserDetailQuery, UserDetailQueryVariables>;
export const CreateUserDocument = new TypedDocumentString(`
    mutation CreateUser($input: CreateUserMutationInput!) {
  createUser(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateUserMutation, CreateUserMutationVariables>;
export const UpdateUserDocument = new TypedDocumentString(`
    mutation UpdateUser($input: UpdateUserMutationInput!) {
  updateUser(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateUserMutation, UpdateUserMutationVariables>;
export const DeleteUserDocument = new TypedDocumentString(`
    mutation DeleteUser($input: DeleteUserMutationInput!) {
  deleteUser(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteUserMutation, DeleteUserMutationVariables>;
export const SchoolLookupsDocument = new TypedDocumentString(`
    query SchoolLookups($first: Int, $offset: Int) {
  escolas(ativo: true, orderBy: ["nome"], first: $first, offset: $offset) {
    totalCount
    edges {
      node {
        id
        uuid
        nome
        codigo
        distrito {
          id
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SchoolLookupsQuery, SchoolLookupsQueryVariables>;
export const ModulosEducacionaisDocument = new TypedDocumentString(`
    query ModulosEducacionais($first: Int, $offset: Int, $search: String, $escolaId: String, $distritoId: String, $faixa: ModuloEducacionalFaixaDeFaltas, $nia: String) {
  modulosEducacionais(
    first: $first
    offset: $offset
    search: $search
    escolaId: $escolaId
    distritoId: $distritoId
    faixaDeFaltas: $faixa
    nia: $nia
    orderBy: ["nome"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        nome
        idade
        sexo
        anoRegisto
        nomeEncarregado
        faixaDeFaltas
        disciplinas {
          numeroDeFaltas
        }
        aproveitamentoPrimeiroTrimestre
        dadosEscolaresCorrectos
        escolaridadeActual
        escola {
          id
          nome
          distrito {
            id
            name
          }
        }
        escolaActual {
          id
          nome
          distrito {
            id
            name
          }
        }
        classe {
          id
          nome
        }
        classeQueFrequenta {
          id
          nome
        }
        aluno {
          id
          nia
          individual {
            id
            uuid
          }
          distrito {
            id
            name
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ModulosEducacionaisQuery, ModulosEducacionaisQueryVariables>;
export const SchoolFormLookupsDocument = new TypedDocumentString(`
    query SchoolFormLookups {
  classes(ativo: true, orderBy: ["ordem"], first: 50) {
    edges {
      node {
        id
        codigo
        nome
        nivel
        ordem
        disciplinasAssociadas(first: 50) {
          edges {
            node {
              id
              quantidadeFaltasAceitaveis
              limiteFaltas
              disciplina {
                id
                nome
                nivel
                quantidadeFaltasAceitaveis
              }
            }
          }
        }
      }
    }
  }
  disciplinas(ativo: true, orderBy: ["nome"], first: 100) {
    edges {
      node {
        id
        nome
        nivel
        quantidadeFaltasAceitaveis
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SchoolFormLookupsQuery, SchoolFormLookupsQueryVariables>;
export const AlunoListDocument = new TypedDocumentString(`
    query AlunoList($first: Int, $offset: Int, $search: String, $sexo: AlunoSexo, $distritoId: ID, $escolaId: ID, $escolaridadeActual: AlunoEscolaridadeActual, $ativo: Boolean, $nia: String) {
  alunos(
    first: $first
    nia: $nia
    offset: $offset
    search: $search
    sexo: $sexo
    distritoId: $distritoId
    escolaId: $escolaId
    escolaridadeActual: $escolaridadeActual
    ativo: $ativo
    orderBy: ["individual__last_name"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        nia
        firstName
        lastName
        dob
        sexo
        idMembroCrianca
        idDaCrianca
        nomeEncarregado
        pontoReferencia
        meioResidencia
        escolaridadeActual
        dadosEscolaresCorrectos
        anoLectivo
        ativo
        distrito {
          id
          uuid
          name
        }
        localidade {
          id
          name
        }
        escola {
          id
          nome
          distrito {
            id
            name
          }
        }
        classe {
          id
          nome
        }
        classeQueFrequenta {
          id
          nome
        }
        individual {
          id
          uuid
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<AlunoListQuery, AlunoListQueryVariables>;
export const AlunoDetailDocument = new TypedDocumentString(`
    query AlunoDetail($id: ID!) {
  aluno(id: $id) {
    id
    uuid
    nia
    firstName
    lastName
    dob
    sexo
    idMembroCrianca
    idDaCrianca
    nomeEncarregado
    pontoReferencia
    meioResidencia
    escolaridadeActual
    dadosEscolaresCorrectos
    anoLectivo
    ativo
    distrito {
      id
      uuid
      name
    }
    localidade {
      id
      name
    }
    escola {
      id
      nome
      distrito {
        id
        name
      }
    }
    classe {
      id
      nome
    }
    classeQueFrequenta {
      id
      nome
    }
    individual {
      id
      uuid
    }
  }
}
    `) as unknown as TypedDocumentString<AlunoDetailQuery, AlunoDetailQueryVariables>;
export const ModuloEducacionalDetailDocument = new TypedDocumentString(`
    query ModuloEducacionalDetail($id: ID!) {
  moduloEducacional(id: $id) {
    id
    uuid
    nome
    idade
    sexo
    anoRegisto
    nomeEncarregado
    idMembroCrianca
    idDaCrianca
    dataNascimento
    escolaridadeActual
    dadosEscolaresCorrectos
    informacoesLocalizacao
    observacoes
    aluno {
      id
      firstName
      lastName
      distrito {
        id
        name
      }
    }
    escola {
      id
      nome
      distrito {
        id
        name
      }
    }
    escolaActual {
      id
      nome
      distrito {
        id
        name
      }
    }
    classe {
      id
      nome
    }
    classeQueFrequenta {
      id
      nome
    }
    disciplinas {
      disciplina {
        id
        nome
        nivel
      }
      tipo
      numeroDeFaltas
      trimestre
    }
  }
}
    `) as unknown as TypedDocumentString<ModuloEducacionalDetailQuery, ModuloEducacionalDetailQueryVariables>;
export const CreateAlunoDocument = new TypedDocumentString(`
    mutation CreateAluno($input: CreateAlunoMutationInput!) {
  createAluno(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateAlunoMutation, CreateAlunoMutationVariables>;
export const UpdateAlunoDocument = new TypedDocumentString(`
    mutation UpdateAluno($input: UpdateAlunoMutationInput!) {
  updateAluno(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateAlunoMutation, UpdateAlunoMutationVariables>;
export const DeleteAlunoDocument = new TypedDocumentString(`
    mutation DeleteAluno($input: DeleteAlunoMutationInput!) {
  deleteAluno(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteAlunoMutation, DeleteAlunoMutationVariables>;
export const CreateModuloEducacionalDocument = new TypedDocumentString(`
    mutation CreateModuloEducacional($input: CreateModuloEducacionalMutationInput!) {
  createModuloEducacional(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateModuloEducacionalMutation, CreateModuloEducacionalMutationVariables>;
export const UpdateModuloEducacionalDocument = new TypedDocumentString(`
    mutation UpdateModuloEducacional($input: UpdateModuloEducacionalMutationInput!) {
  updateModuloEducacional(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateModuloEducacionalMutation, UpdateModuloEducacionalMutationVariables>;
export const DeleteModuloEducacionalDocument = new TypedDocumentString(`
    mutation DeleteModuloEducacional($input: DeleteModuloEducacionalMutationInput!) {
  deleteModuloEducacional(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteModuloEducacionalMutation, DeleteModuloEducacionalMutationVariables>;
export const ChangeIndividualGroupDocument = new TypedDocumentString(`
    mutation ChangeIndividualGroup($input: ChangeIndividualGroupMutationInput!) {
  changeIndividualGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<ChangeIndividualGroupMutation, ChangeIndividualGroupMutationVariables>;
export const IndividualHouseholdDocument = new TypedDocumentString(`
    query IndividualHousehold($id: ID!) {
  individual(id: $id, first: 1) {
    edges {
      node {
        groupindividuals {
          edges {
            node {
              role
              group {
                code
                jsonExt
                location {
                  uuid
                  name
                  type
                  parent {
                    uuid
                    name
                    type
                  }
                }
                head {
                  firstName
                  lastName
                }
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<IndividualHouseholdQuery, IndividualHouseholdQueryVariables>;
export const ReferralTypesCatalogDocument = new TypedDocumentString(`
    query ReferralTypesCatalog {
  tiposEncaminhamento(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        descricao
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ReferralTypesCatalogQuery, ReferralTypesCatalogQueryVariables>;
export const CreateTipoEncaminhamentoCatDocument = new TypedDocumentString(`
    mutation CreateTipoEncaminhamentoCat($input: CreateTipoEncaminhamentoMutationInput!) {
  createTipoEncaminhamento(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTipoEncaminhamentoCatMutation, CreateTipoEncaminhamentoCatMutationVariables>;
export const UpdateTipoEncaminhamentoCatDocument = new TypedDocumentString(`
    mutation UpdateTipoEncaminhamentoCat($input: UpdateTipoEncaminhamentoMutationInput!) {
  updateTipoEncaminhamento(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTipoEncaminhamentoCatMutation, UpdateTipoEncaminhamentoCatMutationVariables>;
export const DeleteTipoEncaminhamentoCatDocument = new TypedDocumentString(`
    mutation DeleteTipoEncaminhamentoCat($input: DeleteTipoEncaminhamentoMutationInput!) {
  deleteTipoEncaminhamento(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTipoEncaminhamentoCatMutation, DeleteTipoEncaminhamentoCatMutationVariables>;
export const TicketFlagsCatalogDocument = new TypedDocumentString(`
    query TicketFlagsCatalog {
  ticketFlags(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        descricao
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketFlagsCatalogQuery, TicketFlagsCatalogQueryVariables>;
export const CreateTicketFlagCatDocument = new TypedDocumentString(`
    mutation CreateTicketFlagCat($input: CreateTicketFlagMutationInput!) {
  createTicketFlag(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketFlagCatMutation, CreateTicketFlagCatMutationVariables>;
export const UpdateTicketFlagCatDocument = new TypedDocumentString(`
    mutation UpdateTicketFlagCat($input: UpdateTicketFlagMutationInput!) {
  updateTicketFlag(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketFlagCatMutation, UpdateTicketFlagCatMutationVariables>;
export const DeleteTicketFlagCatDocument = new TypedDocumentString(`
    mutation DeleteTicketFlagCat($input: DeleteTicketFlagMutationInput!) {
  deleteTicketFlag(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketFlagCatMutation, DeleteTicketFlagCatMutationVariables>;
export const TicketCategoriesCatalogDocument = new TypedDocumentString(`
    query TicketCategoriesCatalog {
  ticketCategories(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        descricao
        parent {
          id
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketCategoriesCatalogQuery, TicketCategoriesCatalogQueryVariables>;
export const CreateTicketCategoryCatDocument = new TypedDocumentString(`
    mutation CreateTicketCategoryCat($input: CreateTicketCategoryMutationInput!) {
  createTicketCategory(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketCategoryCatMutation, CreateTicketCategoryCatMutationVariables>;
export const UpdateTicketCategoryCatDocument = new TypedDocumentString(`
    mutation UpdateTicketCategoryCat($input: UpdateTicketCategoryMutationInput!) {
  updateTicketCategory(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketCategoryCatMutation, UpdateTicketCategoryCatMutationVariables>;
export const DeleteTicketCategoryCatDocument = new TypedDocumentString(`
    mutation DeleteTicketCategoryCat($input: DeleteTicketCategoryMutationInput!) {
  deleteTicketCategory(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketCategoryCatMutation, DeleteTicketCategoryCatMutationVariables>;
export const TicketChannelsCatalogDocument = new TypedDocumentString(`
    query TicketChannelsCatalog {
  ticketChannels(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        descricao
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketChannelsCatalogQuery, TicketChannelsCatalogQueryVariables>;
export const CreateTicketChannelCatDocument = new TypedDocumentString(`
    mutation CreateTicketChannelCat($input: CreateTicketChannelMutationInput!) {
  createTicketChannel(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketChannelCatMutation, CreateTicketChannelCatMutationVariables>;
export const UpdateTicketChannelCatDocument = new TypedDocumentString(`
    mutation UpdateTicketChannelCat($input: UpdateTicketChannelMutationInput!) {
  updateTicketChannel(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketChannelCatMutation, UpdateTicketChannelCatMutationVariables>;
export const DeleteTicketChannelCatDocument = new TypedDocumentString(`
    mutation DeleteTicketChannelCat($input: DeleteTicketChannelMutationInput!) {
  deleteTicketChannel(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketChannelCatMutation, DeleteTicketChannelCatMutationVariables>;
export const TicketPrioritiesCatalogDocument = new TypedDocumentString(`
    query TicketPrioritiesCatalog {
  ticketPriorities(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        ordem
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketPrioritiesCatalogQuery, TicketPrioritiesCatalogQueryVariables>;
export const CreateTicketPriorityCatDocument = new TypedDocumentString(`
    mutation CreateTicketPriorityCat($input: CreateTicketPriorityMutationInput!) {
  createTicketPriority(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketPriorityCatMutation, CreateTicketPriorityCatMutationVariables>;
export const UpdateTicketPriorityCatDocument = new TypedDocumentString(`
    mutation UpdateTicketPriorityCat($input: UpdateTicketPriorityMutationInput!) {
  updateTicketPriority(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketPriorityCatMutation, UpdateTicketPriorityCatMutationVariables>;
export const DeleteTicketPriorityCatDocument = new TypedDocumentString(`
    mutation DeleteTicketPriorityCat($input: DeleteTicketPriorityMutationInput!) {
  deleteTicketPriority(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketPriorityCatMutation, DeleteTicketPriorityCatMutationVariables>;
export const PepModulesCatalogDocument = new TypedDocumentString(`
    query PepModulesCatalog {
  modulosPep(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        descricao
        ordem
        duracaoSemanas
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PepModulesCatalogQuery, PepModulesCatalogQueryVariables>;
export const CreateModuloPepCatDocument = new TypedDocumentString(`
    mutation CreateModuloPepCat($input: CreateModuloPEPMutationInput!) {
  createModuloPep(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateModuloPepCatMutation, CreateModuloPepCatMutationVariables>;
export const UpdateModuloPepCatDocument = new TypedDocumentString(`
    mutation UpdateModuloPepCat($input: UpdateModuloPEPMutationInput!) {
  updateModuloPep(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateModuloPepCatMutation, UpdateModuloPepCatMutationVariables>;
export const DeleteModuloPepCatDocument = new TypedDocumentString(`
    mutation DeleteModuloPepCat($input: DeleteModuloPEPMutationInput!) {
  deleteModuloPep(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteModuloPepCatMutation, DeleteModuloPepCatMutationVariables>;
export const TicketInvolvedPartiesCatalogDocument = new TypedDocumentString(`
    query TicketInvolvedPartiesCatalog {
  ticketInvolvedParties(first: 100, orderBy: ["codigo"]) {
    totalCount
    edges {
      node {
        id
        uuid
        codigo
        nome
        ativo
        descricao
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketInvolvedPartiesCatalogQuery, TicketInvolvedPartiesCatalogQueryVariables>;
export const CreateTicketInvolvedPartyCatDocument = new TypedDocumentString(`
    mutation CreateTicketInvolvedPartyCat($input: CreateTicketInvolvedPartyMutationInput!) {
  createTicketInvolvedParty(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketInvolvedPartyCatMutation, CreateTicketInvolvedPartyCatMutationVariables>;
export const UpdateTicketInvolvedPartyCatDocument = new TypedDocumentString(`
    mutation UpdateTicketInvolvedPartyCat($input: UpdateTicketInvolvedPartyMutationInput!) {
  updateTicketInvolvedParty(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketInvolvedPartyCatMutation, UpdateTicketInvolvedPartyCatMutationVariables>;
export const DeleteTicketInvolvedPartyCatDocument = new TypedDocumentString(`
    mutation DeleteTicketInvolvedPartyCat($input: DeleteTicketInvolvedPartyMutationInput!) {
  deleteTicketInvolvedParty(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketInvolvedPartyCatMutation, DeleteTicketInvolvedPartyCatMutationVariables>;
export const TicketAttachmentTypesCatalogDocument = new TypedDocumentString(`
    query TicketAttachmentTypesCatalog {
  ticketAttachmentType(first: 100) {
    edges {
      node {
        id
        ticketAttachmentType
        ticketGeneralType
        isAutogenerated
        validityTo
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TicketAttachmentTypesCatalogQuery, TicketAttachmentTypesCatalogQueryVariables>;
export const CreateTicketAttachmentTypeCatDocument = new TypedDocumentString(`
    mutation CreateTicketAttachmentTypeCat($input: CreateTicketAttachmentTypeMutationInput!) {
  createTicketAttachmentType(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTicketAttachmentTypeCatMutation, CreateTicketAttachmentTypeCatMutationVariables>;
export const UpdateTicketAttachmentTypeCatDocument = new TypedDocumentString(`
    mutation UpdateTicketAttachmentTypeCat($input: UpdateTicketAttachmentTypeMutationInput!) {
  updateTicketAttachmentType(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTicketAttachmentTypeCatMutation, UpdateTicketAttachmentTypeCatMutationVariables>;
export const DeleteTicketAttachmentTypeCatDocument = new TypedDocumentString(`
    mutation DeleteTicketAttachmentTypeCat($input: DeleteTicketAttachmentTypeMutationInput!) {
  deleteTicketAttachmentType(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTicketAttachmentTypeCatMutation, DeleteTicketAttachmentTypeCatMutationVariables>;
export const SettingsContractsDocument = new TypedDocumentString(`
    query SettingsContracts {
  contract(first: 100, orderBy: ["-dateCreated"], isDeleted: false) {
    edges {
      node {
        id
        code
        state
        amountDue
        amountNotified
        paymentReference
        dateValidFrom
        dateValidTo
        datePaymentDue
        amendment
        policyHolder {
          id
          code
          tradeName
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsContractsQuery, SettingsContractsQueryVariables>;
export const PolicyHoldersDocument = new TypedDocumentString(`
    query PolicyHolders {
  policyHolder(first: 100, isDeleted: false, orderBy: ["code"]) {
    edges {
      node {
        id
        code
        tradeName
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PolicyHoldersQuery, PolicyHoldersQueryVariables>;
export const CreateContractSetDocument = new TypedDocumentString(`
    mutation CreateContractSet($input: CreateContractMutationInput!) {
  createContract(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateContractSetMutation, CreateContractSetMutationVariables>;
export const UpdateContractSetDocument = new TypedDocumentString(`
    mutation UpdateContractSet($input: UpdateContractMutationInput!) {
  updateContract(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateContractSetMutation, UpdateContractSetMutationVariables>;
export const DeleteContractSetDocument = new TypedDocumentString(`
    mutation DeleteContractSet($input: DeleteContractMutationInput!) {
  deleteContract(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteContractSetMutation, DeleteContractSetMutationVariables>;
export const SubmitContractSetDocument = new TypedDocumentString(`
    mutation SubmitContractSet($input: SubmitContractMutationInput!) {
  submitContract(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<SubmitContractSetMutation, SubmitContractSetMutationVariables>;
export const ApproveContractSetDocument = new TypedDocumentString(`
    mutation ApproveContractSet($input: ApproveContractMutationInput!) {
  approveContract(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<ApproveContractSetMutation, ApproveContractSetMutationVariables>;
export const CounterContractSetDocument = new TypedDocumentString(`
    mutation CounterContractSet($input: CounterContractMutationInput!) {
  counterContract(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CounterContractSetMutation, CounterContractSetMutationVariables>;
export const SettingsSubjectsDocument = new TypedDocumentString(`
    query SettingsSubjects {
  disciplinas(first: 100, orderBy: ["nome"]) {
    edges {
      node {
        id
        uuid
        nome
        nivel
        ativo
        quantidadeFaltasAceitaveis
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsSubjectsQuery, SettingsSubjectsQueryVariables>;
export const SettingsGradesDocument = new TypedDocumentString(`
    query SettingsGrades {
  classes(first: 100, orderBy: ["ordem"]) {
    edges {
      node {
        id
        uuid
        codigo
        nome
        nivel
        ordem
        ativo
        disciplinasAssociadas(first: 100) {
          edges {
            node {
              id
              quantidadeFaltasAceitaveis
              disciplina {
                id
                nome
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsGradesQuery, SettingsGradesQueryVariables>;
export const SettingsCoordinationsDocument = new TypedDocumentString(`
    query SettingsCoordinations {
  coordenacoesDistritais(first: 100) {
    edges {
      node {
        id
        uuid
        ativo
        observacoes
        distrito {
          id
          uuid
          name
        }
        coordenador {
          id
          username
        }
        tecnicoAdministrativo {
          id
          username
        }
        tecnicosOperacionais {
          id
          tecnico {
            id
            username
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsCoordinationsQuery, SettingsCoordinationsQueryVariables>;
export const CreateDisciplinaSetDocument = new TypedDocumentString(`
    mutation CreateDisciplinaSet($input: CreateDisciplinaMutationInput!) {
  createDisciplina(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateDisciplinaSetMutation, CreateDisciplinaSetMutationVariables>;
export const CreateClasseSetDocument = new TypedDocumentString(`
    mutation CreateClasseSet($input: CreateClasseMutationInput!) {
  createClasse(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateClasseSetMutation, CreateClasseSetMutationVariables>;
export const CreateCoordenacaoDistritalSetDocument = new TypedDocumentString(`
    mutation CreateCoordenacaoDistritalSet($input: CreateCoordenacaoDistritalMutationInput!) {
  createCoordenacaoDistrital(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateCoordenacaoDistritalSetMutation, CreateCoordenacaoDistritalSetMutationVariables>;
export const UpdateDisciplinaSetDocument = new TypedDocumentString(`
    mutation UpdateDisciplinaSet($input: UpdateDisciplinaMutationInput!) {
  updateDisciplina(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateDisciplinaSetMutation, UpdateDisciplinaSetMutationVariables>;
export const UpdateClasseSetDocument = new TypedDocumentString(`
    mutation UpdateClasseSet($input: UpdateClasseMutationInput!) {
  updateClasse(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateClasseSetMutation, UpdateClasseSetMutationVariables>;
export const UpdateCoordenacaoDistritalSetDocument = new TypedDocumentString(`
    mutation UpdateCoordenacaoDistritalSet($input: UpdateCoordenacaoDistritalMutationInput!) {
  updateCoordenacaoDistrital(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateCoordenacaoDistritalSetMutation, UpdateCoordenacaoDistritalSetMutationVariables>;
export const DeleteDisciplinaSetDocument = new TypedDocumentString(`
    mutation DeleteDisciplinaSet($input: DeleteDisciplinaMutationInput!) {
  deleteDisciplina(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteDisciplinaSetMutation, DeleteDisciplinaSetMutationVariables>;
export const DeleteClasseSetDocument = new TypedDocumentString(`
    mutation DeleteClasseSet($input: DeleteClasseMutationInput!) {
  deleteClasse(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteClasseSetMutation, DeleteClasseSetMutationVariables>;
export const DeleteCoordenacaoDistritalSetDocument = new TypedDocumentString(`
    mutation DeleteCoordenacaoDistritalSet($input: DeleteCoordenacaoDistritalMutationInput!) {
  deleteCoordenacaoDistrital(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteCoordenacaoDistritalSetMutation, DeleteCoordenacaoDistritalSetMutationVariables>;
export const SettingsSchoolsDocument = new TypedDocumentString(`
    query SettingsSchools($first: Int, $offset: Int) {
  escolas(first: $first, offset: $offset, orderBy: ["nome"]) {
    totalCount
    edges {
      node {
        id
        uuid
        nome
        codigo
        nivel
        ativo
        distrito {
          id
          uuid
          name
        }
        localidade {
          id
          uuid
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsSchoolsQuery, SettingsSchoolsQueryVariables>;
export const CreateEscolaSetDocument = new TypedDocumentString(`
    mutation CreateEscolaSet($input: CreateEscolaMutationInput!) {
  createEscola(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateEscolaSetMutation, CreateEscolaSetMutationVariables>;
export const UpdateEscolaSetDocument = new TypedDocumentString(`
    mutation UpdateEscolaSet($input: UpdateEscolaMutationInput!) {
  updateEscola(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateEscolaSetMutation, UpdateEscolaSetMutationVariables>;
export const DeleteEscolaSetDocument = new TypedDocumentString(`
    mutation DeleteEscolaSet($input: DeleteEscolaMutationInput!) {
  deleteEscola(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteEscolaSetMutation, DeleteEscolaSetMutationVariables>;
export const EtlServicesDocument = new TypedDocumentString(`
    query EtlServices {
  etlServicesByServiceName {
    etlServices {
      nameOfService
    }
  }
}
    `) as unknown as TypedDocumentString<EtlServicesQuery, EtlServicesQueryVariables>;
export const RunEtlDocument = new TypedDocumentString(`
    mutation RunEtl($input: ETLServiceMutationInput!) {
  etlServiceMutation(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<RunEtlMutation, RunEtlMutationVariables>;
export const SettingsLocationsDocument = new TypedDocumentString(`
    query SettingsLocations($type: String, $parentUuid: String, $first: Int, $offset: Int) {
  locations(
    type: $type
    parent_Uuid: $parentUuid
    orderBy: ["code"]
    first: $first
    offset: $offset
  ) {
    pageInfo {
      hasNextPage
    }
    edges {
      node {
        id
        uuid
        code
        name
        type
        malePopulation
        femalePopulation
        otherPopulation
        families
        parent {
          id
          uuid
          code
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsLocationsQuery, SettingsLocationsQueryVariables>;
export const CreateLocationSetDocument = new TypedDocumentString(`
    mutation CreateLocationSet($input: CreateLocationMutationInput!) {
  createLocation(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateLocationSetMutation, CreateLocationSetMutationVariables>;
export const UpdateLocationSetDocument = new TypedDocumentString(`
    mutation UpdateLocationSet($input: UpdateLocationMutationInput!) {
  updateLocation(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateLocationSetMutation, UpdateLocationSetMutationVariables>;
export const DeleteLocationSetDocument = new TypedDocumentString(`
    mutation DeleteLocationSet($input: DeleteLocationMutationInput!) {
  deleteLocation(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteLocationSetMutation, DeleteLocationSetMutationVariables>;
export const OpenSearchDashboardsDocument = new TypedDocumentString(`
    query OpenSearchDashboards {
  opensearchDashboard(first: 100, orderBy: ["name"]) {
    edges {
      node {
        id
        uuid
        name
        url
        synchDisabled
        dateUpdated
      }
    }
  }
}
    `) as unknown as TypedDocumentString<OpenSearchDashboardsQuery, OpenSearchDashboardsQueryVariables>;
export const UpdateDashboardSetDocument = new TypedDocumentString(`
    mutation UpdateDashboardSet($input: UpdateOpenSearchDashboardMutationInput!) {
  updateDashboard(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateDashboardSetMutation, UpdateDashboardSetMutationVariables>;
export const SettingsPaymentPointsDocument = new TypedDocumentString(`
    query SettingsPaymentPoints {
  paymentPoint(isDeleted: false, first: 100, orderBy: ["name"]) {
    edges {
      node {
        id
        uuid
        name
        location {
          id
          uuid
          name
          type
          parent {
            id
            uuid
            name
          }
        }
        ppm {
          id
          username
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsPaymentPointsQuery, SettingsPaymentPointsQueryVariables>;
export const SettingsPaymentPlansDocument = new TypedDocumentString(`
    query SettingsPaymentPlans {
  paymentPlan(isDeleted: false, first: 100, orderBy: ["code"]) {
    edges {
      node {
        id
        code
        name
        calculation
        benefitPlanId
        benefitPlanTypeName
        periodicity
        dateValidFrom
        dateValidTo
        jsonExt
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsPaymentPlansQuery, SettingsPaymentPlansQueryVariables>;
export const CalculationRulesDocument = new TypedDocumentString(`
    query CalculationRules {
  calculationRules {
    calculationRules {
      uuid
      calculationClassName
      description
      status
    }
  }
}
    `) as unknown as TypedDocumentString<CalculationRulesQuery, CalculationRulesQueryVariables>;
export const CreatePaymentPointSetDocument = new TypedDocumentString(`
    mutation CreatePaymentPointSet($input: CreatePaymentPointMutationInput!) {
  createPaymentPoint(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreatePaymentPointSetMutation, CreatePaymentPointSetMutationVariables>;
export const UpdatePaymentPointSetDocument = new TypedDocumentString(`
    mutation UpdatePaymentPointSet($input: UpdatePaymentPointMutationInput!) {
  updatePaymentPoint(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdatePaymentPointSetMutation, UpdatePaymentPointSetMutationVariables>;
export const DeletePaymentPointSetDocument = new TypedDocumentString(`
    mutation DeletePaymentPointSet($input: DeletePaymentPointMutationInput!) {
  deletePaymentPoint(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeletePaymentPointSetMutation, DeletePaymentPointSetMutationVariables>;
export const CreatePaymentPlanSetDocument = new TypedDocumentString(`
    mutation CreatePaymentPlanSet($input: CreatePaymentPlanMutationInput!) {
  createPaymentPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreatePaymentPlanSetMutation, CreatePaymentPlanSetMutationVariables>;
export const UpdatePaymentPlanSetDocument = new TypedDocumentString(`
    mutation UpdatePaymentPlanSet($input: UpdatePaymentPlanMutationInput!) {
  updatePaymentPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdatePaymentPlanSetMutation, UpdatePaymentPlanSetMutationVariables>;
export const DeletePaymentPlanSetDocument = new TypedDocumentString(`
    mutation DeletePaymentPlanSet($input: DeletePaymentPlanMutationInput!) {
  deletePaymentPlan(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeletePaymentPlanSetMutation, DeletePaymentPlanSetMutationVariables>;
export const SettingsTaskGroupsDocument = new TypedDocumentString(`
    query SettingsTaskGroups {
  taskGroup(isDeleted: false, first: 100, orderBy: ["code"]) {
    edges {
      node {
        id
        uuid
        code
        completionPolicy
        jsonExt
        taskexecutorSet(isDeleted: false, first: 100) {
          edges {
            node {
              id
              user {
                id
                username
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SettingsTaskGroupsQuery, SettingsTaskGroupsQueryVariables>;
export const CreateTaskGroupSetDocument = new TypedDocumentString(`
    mutation CreateTaskGroupSet($input: CreateTaskGroupMutationInput!) {
  createTaskGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateTaskGroupSetMutation, CreateTaskGroupSetMutationVariables>;
export const UpdateTaskGroupSetDocument = new TypedDocumentString(`
    mutation UpdateTaskGroupSet($input: UpdateTaskGroupMutationInput!) {
  updateTaskGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<UpdateTaskGroupSetMutation, UpdateTaskGroupSetMutationVariables>;
export const DeleteTaskGroupSetDocument = new TypedDocumentString(`
    mutation DeleteTaskGroupSet($input: DeleteTaskGroupMutationInput!) {
  deleteTaskGroup(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteTaskGroupSetMutation, DeleteTaskGroupSetMutationVariables>;
export const TaskGroupDetailDocument = new TypedDocumentString(`
    query TaskGroupDetail($id: ID!) {
  taskGroup(id: $id, first: 1) {
    edges {
      node {
        id
        uuid
        code
        completionPolicy
        jsonExt
        taskexecutorSet(isDeleted: false, first: 100) {
          edges {
            node {
              id
              user {
                id
                username
                iUser {
                  otherNames
                  lastName
                  email
                }
              }
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TaskGroupDetailQuery, TaskGroupDetailQueryVariables>;
export const UserPickDocument = new TypedDocumentString(`
    query UserPick($str: String) {
  users(str: $str, first: 20, orderBy: ["iUser__last_name"]) {
    edges {
      node {
        id
        username
        iUser {
          otherNames
          lastName
          email
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<UserPickQuery, UserPickQueryVariables>;
export const TaskListDocument = new TypedDocumentString(`
    query TaskList($first: Int, $offset: Int, $status: TaskStatus, $source: String, $entityIds: [UUID], $search: String) {
  task(
    first: $first
    offset: $offset
    status: $status
    source: $source
    entityIds: $entityIds
    entityString_Icontains: $search
    isDeleted: false
    orderBy: ["-dateCreated"]
  ) {
    totalCount
    edges {
      node {
        id
        uuid
        source
        entityId
        entityString
        status
        businessEvent
        businessStatus
        businessData
        dateCreated
        userCreated {
          username
        }
        taskGroup {
          id
          uuid
          code
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TaskListQuery, TaskListQueryVariables>;
export const ResolveTaskDocument = new TypedDocumentString(`
    mutation ResolveTask($input: ResolveTaskMutationInput!) {
  resolveTask(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<ResolveTaskMutation, ResolveTaskMutationVariables>;
export const TaskDetailDocument = new TypedDocumentString(`
    query TaskDetail($id: ID!) {
  task(id: $id, first: 1) {
    edges {
      node {
        id
        uuid
        source
        entityId
        entityString
        status
        businessEvent
        businessStatus
        businessData
        dateCreated
        dateUpdated
        userCreated {
          username
        }
        taskGroup {
          id
          uuid
          code
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<TaskDetailQuery, TaskDetailQueryVariables>;
export const InvoiceListDocument = new TypedDocumentString(`
    query InvoiceList($first: Int, $offset: Int, $code: String, $status: InvoiceStatus) {
  invoice(
    first: $first
    offset: $offset
    code_Icontains: $code
    status: $status
    isDeleted: false
    orderBy: ["-dateInvoice"]
  ) {
    totalCount
    edges {
      node {
        id
        code
        codeExt
        dateInvoice
        dateDue
        datePayed
        amountTotal
        currencyCode
        status
        subjectTypeName
        subject
        thirdpartyTypeName
        thirdparty
        paymentReference
      }
    }
  }
}
    `) as unknown as TypedDocumentString<InvoiceListQuery, InvoiceListQueryVariables>;
export const BillListDocument = new TypedDocumentString(`
    query BillList($first: Int, $offset: Int, $code: String, $status: BillStatus) {
  bill(
    first: $first
    offset: $offset
    code_Icontains: $code
    status: $status
    isDeleted: false
    orderBy: ["-dateBill"]
  ) {
    totalCount
    edges {
      node {
        id
        code
        codeExt
        dateBill
        dateDue
        datePayed
        amountTotal
        currencyCode
        status
        subjectTypeName
        subject
        thirdpartyTypeName
        thirdparty
        paymentReference
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BillListQuery, BillListQueryVariables>;
export const CreateInvoicePaymentDocument = new TypedDocumentString(`
    mutation CreateInvoicePayment($input: CreateInvoicePaymentMutationInput!) {
  createInvoicePayment(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateInvoicePaymentMutation, CreateInvoicePaymentMutationVariables>;
export const CreateBillPaymentDocument = new TypedDocumentString(`
    mutation CreateBillPayment($input: CreateBillPaymentMutationInput!) {
  createBillPayment(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<CreateBillPaymentMutation, CreateBillPaymentMutationVariables>;
export const BillDetailDocument = new TypedDocumentString(`
    query BillDetail($id: ID!) {
  bill(id: $id, first: 1) {
    edges {
      node {
        id
        code
        codeExt
        codeTp
        status
        currencyCode
        currencyTpCode
        amountNet
        amountDiscount
        amountTotal
        dateBill
        dateDue
        datePayed
        note
        terms
        paymentReference
        subjectTypeName
        subject
        thirdpartyTypeName
        thirdparty
        dateCreated
        dateUpdated
        userCreated {
          username
        }
        userUpdated {
          username
        }
        lineItemsBill(first: 100, isDeleted: false) {
          totalCount
          edges {
            node {
              id
              code
              description
              quantity
              unitPrice
              discount
              deduction
              amountNet
              amountTotal
            }
          }
        }
        paymentsBill(first: 100, isDeleted: false) {
          totalCount
          edges {
            node {
              id
              codeTp
              codeExt
              codeReceipt
              label
              status
              amountPayed
              fees
              amountReceived
              datePayment
              paymentOrigin
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BillDetailQuery, BillDetailQueryVariables>;
export const InvoiceDetailDocument = new TypedDocumentString(`
    query InvoiceDetail($id: ID!) {
  invoice(id: $id, first: 1) {
    edges {
      node {
        id
        code
        codeExt
        codeTp
        status
        currencyCode
        currencyTpCode
        amountNet
        amountDiscount
        amountTotal
        dateInvoice
        dateDue
        datePayed
        note
        terms
        paymentReference
        subjectTypeName
        subject
        thirdpartyTypeName
        thirdparty
        dateCreated
        dateUpdated
        userCreated {
          username
        }
        userUpdated {
          username
        }
        lineItems(first: 100, isDeleted: false) {
          totalCount
          edges {
            node {
              id
              code
              description
              quantity
              unitPrice
              discount
              deduction
              amountNet
              amountTotal
            }
          }
        }
        payments(first: 100, isDeleted: false) {
          totalCount
          edges {
            node {
              id
              codeTp
              codeExt
              codeReceipt
              label
              status
              amountPayed
              fees
              amountReceived
              datePayment
              paymentOrigin
            }
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<InvoiceDetailQuery, InvoiceDetailQueryVariables>;
export const DeleteBillDocument = new TypedDocumentString(`
    mutation DeleteBill($input: DeleteBillMutationInput!) {
  deleteBill(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteBillMutation, DeleteBillMutationVariables>;
export const DeleteInvoiceDocument = new TypedDocumentString(`
    mutation DeleteInvoice($input: DeleteInvoiceMutationInput!) {
  deleteInvoice(input: $input) {
    clientMutationId
    internalId
  }
}
    `) as unknown as TypedDocumentString<DeleteInvoiceMutation, DeleteInvoiceMutationVariables>;
export const PaymentInvoicesBySubjectDocument = new TypedDocumentString(`
    query PaymentInvoicesBySubject($subject: UUID!) {
  paymentInvoice(
    subjectIds: [$subject]
    first: 100
    isDeleted: false
    orderBy: ["-datePayment"]
  ) {
    edges {
      node {
        id
        codeTp
        codeExt
        codeReceipt
        label
        reconciliationStatus
        fees
        amountReceived
        datePayment
        paymentOrigin
        payerRef
        payerName
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PaymentInvoicesBySubjectQuery, PaymentInvoicesBySubjectQueryVariables>;
export const GlobalSearchDocument = new TypedDocumentString(`
    query GlobalSearch($term: String!, $first: Int) {
  globalSearch(term: $term, first: $first) {
    type
    id
    uuid
    label
    sublabel
  }
}
    `) as unknown as TypedDocumentString<GlobalSearchQuery, GlobalSearchQueryVariables>;