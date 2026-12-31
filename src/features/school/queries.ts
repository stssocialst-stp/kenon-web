import { graphql } from '../../gql'

export const SchoolLookupsQuery = graphql(`
  query SchoolLookups($first: Int, $offset: Int) {
    escolas(ativo: true, orderBy: ["nome"], first: $first, offset: $offset) {
      totalCount
      edges { node { id uuid nome codigo distrito { id name } } }
    }
  }
`)

export const ModulosEducacionaisQuery = graphql(`
  query ModulosEducacionais($first: Int, $offset: Int, $search: String, $escolaId: String, $distritoId: String, $faixa: ModuloEducacionalFaixaDeFaltas, $nia: String) {
    modulosEducacionais(first: $first, offset: $offset, search: $search, escolaId: $escolaId, distritoId: $distritoId, faixaDeFaltas: $faixa, nia: $nia, orderBy: ["nome"]) {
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
          disciplinas { numeroDeFaltas }
          aproveitamentoPrimeiroTrimestre
          dadosEscolaresCorrectos
          escolaridadeActual
          escola { id nome distrito { id name } }
          escolaActual { id nome distrito { id name } }
          classe { id nome }
          classeQueFrequenta { id nome }
          aluno { id nia individual { id uuid } distrito { id name } }
        }
      }
    }
  }
`)


export const SchoolFormLookupsQuery = graphql(`
  query SchoolFormLookups {
    classes(ativo: true, orderBy: ["ordem"], first: 50) {
      edges { node { id codigo nome nivel ordem disciplinasAssociadas(first: 50) { edges { node { id quantidadeFaltasAceitaveis limiteFaltas disciplina { id nome nivel quantidadeFaltasAceitaveis } } } } } }
    }
    disciplinas(ativo: true, orderBy: ["nome"], first: 100) { edges { node { id nome nivel quantidadeFaltasAceitaveis } } }
  }
`)

export const AlunoListQuery = graphql(`
  query AlunoList($first: Int, $offset: Int, $search: String, $sexo: AlunoSexo, $distritoId: ID, $escolaId: ID, $escolaridadeActual: AlunoEscolaridadeActual, $ativo: Boolean, $nia: String) {
    alunos(first: $first, nia: $nia, offset: $offset, search: $search, sexo: $sexo, distritoId: $distritoId, escolaId: $escolaId, escolaridadeActual: $escolaridadeActual, ativo: $ativo, orderBy: ["individual__last_name"]) {
      totalCount
      edges { node {
        id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia
        escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo
        distrito { id uuid name } localidade { id name }
        escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }
        individual { id uuid }
      } }
    }
  }
`)

export const AlunoDetailQuery = graphql(`
  query AlunoDetail($id: ID!) {
    aluno(id: $id) {
      id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia
      escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo
      distrito { id uuid name } localidade { id name }
      escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }
      individual { id uuid }
    }
  }
`)

export const ModuloEducacionalDetailQuery = graphql(`
  query ModuloEducacionalDetail($id: ID!) {
    moduloEducacional(id: $id) {
      id uuid nome idade sexo anoRegisto nomeEncarregado idMembroCrianca idDaCrianca dataNascimento escolaridadeActual
      dadosEscolaresCorrectos informacoesLocalizacao observacoes
      aluno { id firstName lastName distrito { id name } }
      escola { id nome distrito { id name } } escolaActual { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }
      disciplinas { disciplina { id nome nivel } tipo numeroDeFaltas trimestre }
    }
  }
`)

export const CreateAlunoMutation = graphql(`
  mutation CreateAluno($input: CreateAlunoMutationInput!) { createAluno(input: $input) { clientMutationId internalId } }
`)
export const UpdateAlunoMutation = graphql(`
  mutation UpdateAluno($input: UpdateAlunoMutationInput!) { updateAluno(input: $input) { clientMutationId internalId } }
`)
export const DeleteAlunoMutation = graphql(`
  mutation DeleteAluno($input: DeleteAlunoMutationInput!) { deleteAluno(input: $input) { clientMutationId internalId } }
`)
export const CreateModuloEducacionalMutation = graphql(`
  mutation CreateModuloEducacional($input: CreateModuloEducacionalMutationInput!) { createModuloEducacional(input: $input) { clientMutationId internalId } }
`)
export const UpdateModuloEducacionalMutation = graphql(`
  mutation UpdateModuloEducacional($input: UpdateModuloEducacionalMutationInput!) { updateModuloEducacional(input: $input) { clientMutationId internalId } }
`)
export const DeleteModuloEducacionalMutation = graphql(`
  mutation DeleteModuloEducacional($input: DeleteModuloEducacionalMutationInput!) { deleteModuloEducacional(input: $input) { clientMutationId internalId } }
`)

export const ChangeIndividualGroupMutation = graphql(`
  mutation ChangeIndividualGroup($input: ChangeIndividualGroupMutationInput!) {
    changeIndividualGroup(input: $input) { clientMutationId internalId }
  }
`)

/** Household of an individual: used to pre-fill a new student (guardian = household head). */
export const IndividualHouseholdQuery = graphql(`
  query IndividualHousehold($id: ID!) {
    individual(id: $id, first: 1) {
      edges { node { groupindividuals { edges { node { role group { code jsonExt location { uuid name type parent { uuid name type } } head { firstName lastName } } } } } } }
    }
  }
`)
