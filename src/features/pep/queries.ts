import { graphql } from '../../gql'

export const PepLookupsQuery = graphql(`
  query PepLookups {
    modulosPep(ativo: true, orderBy: ["ordem"]) {
      edges { node { id uuid codigo nome ordem } }
    }
    tiposEncaminhamento(ativo: true, orderBy: ["nome"]) {
      edges { node { id uuid codigo nome } }
    }
  }
`)

export const SessaoListQuery = graphql(`
  query SessaoList($first: Int, $offset: Int, $codigo: String, $distritoId: ID, $moduloId: ID, $status: SessaoPEPStatus) {
    sessoesPep(first: $first, offset: $offset, codigoSessao_Icontains: $codigo, distritoId: $distritoId, moduloId: $moduloId, status: $status, orderBy: ["-dataSessao"]) {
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
          distrito { id name }
          modulo { id codigo nome }
          grupoFamilia { id codigo nome }
          tecnicosFormadores { id username }
          presencas(first: 1) { totalCount }
          execucao { id }
          supervisoes(first: 1) { totalCount }
        }
      }
    }
  }
`)

export const SessaoDetailQuery = graphql(`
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
      distrito { id uuid name }
      modulo { id codigo nome }
      grupoFamilia { id codigo nome numeroFamilias localidade { id name } }
      coordenadorDistrital { id username }
      tecnicoSocial { id username }
      tecnicosFormadores { id username }
      presencas(first: 100) {
        totalCount
        edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { id nome } } }
      }
      execucao { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia }
      supervisoes(first: 20) {
        edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos } }
      }
    }
  }
`)

export const GrupoFamiliarListQuery = graphql(`
  query GrupoFamiliarList($first: Int, $offset: Int, $search: String, $distritoId: String, $ativo: Boolean) {
    gruposFamiliares(first: $first, offset: $offset, nome_Icontains: $search, distritoId: $distritoId, ativo: $ativo, orderBy: ["codigo"]) {
      totalCount
      edges {
        node {
          id
          uuid
          codigo
          nome
          numeroFamilias
          ativo
          distrito { id name }
          localidade { id name }
          sessaopepSet(first: 1) { totalCount }
        }
      }
    }
  }
`)

export const EncaminhamentoListQuery = graphql(`
  query EncaminhamentoList($first: Int, $offset: Int, $search: String, $status: EncaminhamentoSessaoStatus) {
    encaminhamentosSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, status: $status, orderBy: ["-dataEncaminhamento"]) {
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
          tipoEncaminhamento { id nome }
          tecnicoResponsavel { id username }
          observacoes
          sessao { id codigoSessao }
        }
      }
    }
  }
`)

export const RelatoriosDistritaisQuery = graphql(`
  query RelatoriosDistritais($first: Int, $offset: Int, $ano: Int) {
    relatoriosDistritais(first: $first, offset: $offset, ano: $ano, orderBy: ["-periodoInicio"]) {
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
          distrito { id uuid name }
          coordenadorDistrital { id username }
          tecnicoAdministrativo { id username }
        }
      }
    }
  }
`)

export const RoteirosQuery = graphql(`
  query Roteiros($first: Int, $offset: Int) {
    roteirosReuniaoBimestral(first: $first, offset: $offset, orderBy: ["-dataReuniao"]) {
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
          coordenadorNacional { id username }
        }
      }
    }
  }
`)

export const RelatoriosSupervisaoQuery = graphql(`
  query RelatoriosSupervisao($first: Int, $offset: Int, $ano: Int) {
    relatoriosSupervisaoBimestral(first: $first, offset: $offset, ano: $ano, orderBy: ["-ano"]) {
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
          distrito { id uuid name }
        }
      }
    }
  }
`)

export const PepUsersQuery = graphql(`
  query PepUsers($first: Int, $offset: Int) {
    users(first: $first, offset: $offset, orderBy: ["iUser__last_name"]) {
      totalCount
      edges { node { id username iUser { otherNames lastName } } }
    }
  }
`)

export const CreateSessaoPepMutation = graphql(`
  mutation CreateSessaoPep($input: CreateSessaoPEPMutationInput!) {
    createSessaoPep(input: $input) { clientMutationId internalId }
  }
`)

export const CreatePresencaSessaoMutation = graphql(`
  mutation CreatePresencaSessao($input: CreatePresencaSessaoMutationInput!) {
    createPresencaSessao(input: $input) { clientMutationId internalId }
  }
`)

export const RegistrarPresencasBatchMutation = graphql(`
  mutation RegistrarPresencasBatch($input: RegistrarPresencasBatchMutationInput!) {
    registrarPresencasBatch(input: $input) { clientMutationId internalId }
  }
`)

export const CreateExecucaoSessaoMutation = graphql(`
  mutation CreateExecucaoSessao($input: CreateExecucaoSessaoMutationInput!) {
    createExecucaoSessao(input: $input) { clientMutationId internalId }
  }
`)

export const CreateSupervisaoSessaoMutation = graphql(`
  mutation CreateSupervisaoSessao($input: CreateSupervisaoSessaoMutationInput!) {
    createSupervisaoSessao(input: $input) { clientMutationId internalId }
  }
`)

export const CreateEncaminhamentoMutation = graphql(`
  mutation CreateEncaminhamento($input: CreateEncaminhamentoMutationInput!) {
    createEncaminhamento(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateEncaminhamentoMutation = graphql(`
  mutation UpdateEncaminhamento($input: UpdateEncaminhamentoMutationInput!) {
    updateEncaminhamento(input: $input) { clientMutationId internalId }
  }
`)

export const CreateRelatorioDistritalMutation = graphql(`
  mutation CreateRelatorioDistrital($input: CreateRelatorioDistritalMutationInput!) {
    createRelatorioDistrital(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateRelatorioDistritalMutation = graphql(`
  mutation UpdateRelatorioDistrital($input: UpdateRelatorioDistritalMutationInput!) {
    updateRelatorioDistrital(input: $input) { clientMutationId internalId }
  }
`)

export const CreateRelatorioSupervisaoMutation = graphql(`
  mutation CreateRelatorioSupervisao($input: CreateRelatorioSupervisaoMutationInput!) {
    createRelatorioSupervisao(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateRelatorioSupervisaoMutation = graphql(`
  mutation UpdateRelatorioSupervisao($input: UpdateRelatorioSupervisaoMutationInput!) {
    updateRelatorioSupervisao(input: $input) { clientMutationId internalId }
  }
`)

export const CreateRoteiroReuniaoMutation = graphql(`
  mutation CreateRoteiroReuniao($input: CreateRoteiroReuniaoMutationInput!) {
    createRoteiroReuniao(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateRoteiroReuniaoMutation = graphql(`
  mutation UpdateRoteiroReuniao($input: UpdateRoteiroReuniaoMutationInput!) {
    updateRoteiroReuniao(input: $input) { clientMutationId internalId }
  }
`)

export const CreateGrupoFamiliarMutation = graphql(`
  mutation CreateGrupoFamiliar($input: CreateGrupoFamiliarMutationInput!) { createGrupoFamiliar(input: $input) { clientMutationId internalId } }
`)

export const UpdateGrupoFamiliarMutation = graphql(`
  mutation UpdateGrupoFamiliar($input: UpdateGrupoFamiliarMutationInput!) { updateGrupoFamiliar(input: $input) { clientMutationId internalId } }
`)

export const DeleteGrupoFamiliarMutation = graphql(`
  mutation DeleteGrupoFamiliar($input: DeleteGrupoFamiliarMutationInput!) { deleteGrupoFamiliar(input: $input) { clientMutationId internalId } }
`)

export const UpdateSessaoPepMutation = graphql(`
  mutation UpdateSessaoPep($input: UpdateSessaoPEPMutationInput!) { updateSessaoPep(input: $input) { clientMutationId internalId } }
`)

export const DeleteSessaoPepMutation = graphql(`
  mutation DeleteSessaoPep($input: DeleteSessaoPEPMutationInput!) { deleteSessaoPep(input: $input) { clientMutationId internalId } }
`)

export const PresencasListQuery = graphql(`
  query PresencasList($first: Int, $offset: Int, $search: String, $estado: PresencaSessaoEstado) {
    presencasSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, estado: $estado) {
      totalCount
      edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { nome } sessao { id codigoSessao dataSessao distrito { name } } } }
    }
  }
`)

export const ExecucoesListQuery = graphql(`
  query ExecucoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {
    execucoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: ["-dataExecucao"]) {
      totalCount
      edges { node { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia sessao { id codigoSessao distrito { name } } } }
    }
  }
`)

export const SupervisoesListQuery = graphql(`
  query SupervisoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {
    supervisoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: ["-dataSupervisao"]) {
      totalCount
      edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos sessao { id codigoSessao distrito { name } } } }
    }
  }
`)

/** Head of each family (group) by uuid, for presences saved without nomeFamilia. */
export const FamilyHeadQuery = graphql(`
  query PepFamilyHead($id: ID) {
    individual(id: $id, first: 1) { edges { node { uuid firstName lastName } } }
  }
`)

/** Fallback when familiaId is a group uuid. Separate request, so a refusal on one does not hide the other. */
export const FamilyGroupHeadQuery = graphql(`
  query PepFamilyGroupHead($id: ID) {
    group(id: $id, first: 1) { edges { node { uuid code head { firstName lastName } } } }
  }
`)

export const GrupoFamiliarDetailQuery = graphql(`
  query GrupoFamiliarDetail($codigo: String, $sFirst: Int, $sOffset: Int) {
    gruposFamiliares(codigo: $codigo, first: 1) {
      edges { node {
        id uuid codigo nome numeroFamilias ativo
        distrito { id uuid name } localidade { id name }
        sessaopepSet(first: $sFirst, offset: $sOffset) { totalCount edges { node { id uuid codigoSessao dataSessao status } } }
      } }
    }
  }
`)

export const GrupoFamiliarMembrosQuery = graphql(`
  query GrupoFamiliarMembros($codigo: String, $ativos: Boolean, $search: String, $first: Int = 100, $offset: Int = 0) {
    gruposFamiliares(codigo: $codigo, first: 1) {
      edges { node { id membros(first: $first, offset: $offset, ativos: $ativos, search: $search) {
        totalCount
        edges { node { id uuid dataEntrada dataSaida observacoes agregado { id uuid code head { id uuid firstName lastName } location { name } } } }
      } } }
    }
  }
`)

export const GruposDoAgregadoQuery = graphql(`
  query GruposDoAgregado($agregadoId: String) {
    gruposFamiliares(agregadoId: $agregadoId, first: 5) { edges { node { id codigo nome } } }
  }
`)

export const AdicionarFamiliasGrupoMutation = graphql(`
  mutation AdicionarFamiliasGrupo($input: AdicionarFamiliasGrupoMutationInput!) {
    adicionarFamiliasGrupo(input: $input) { clientMutationId internalId }
  }
`)

export const RemoverFamiliaGrupoMutation = graphql(`
  mutation RemoverFamiliaGrupo($input: RemoverFamiliaGrupoMutationInput!) {
    removerFamiliaGrupo(input: $input) { clientMutationId internalId }
  }
`)
