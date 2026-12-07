import { graphql } from '../../gql'

export const PepLookupsQuery = graphql(`
  query PepLookups {
    modulosPep(ativo: true, orderBy: ["ordem"]) {
      edges { node { id uuid codigo nome ordem } }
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
      distrito { id name }
      modulo { id codigo nome }
      grupoFamilia { id codigo nome numeroFamilias localidade { id name } }
      coordenadorDistrital { id username }
      tecnicoSocial { id username }
      tecnicosFormadores { id username }
      presencas(first: 200) {
        totalCount
        edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { id nome } } }
      }
      execucao { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } }
      supervisoes(first: 20) {
        edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } } }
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
          tecnicoResponsavel { username }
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
          distrito { id name }
          coordenadorDistrital { username }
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
          dataProximaReuniao
          coordenadorNacional { username }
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
          distrito { id name }
        }
      }
    }
  }
`)
