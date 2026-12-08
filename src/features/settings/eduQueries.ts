import { graphql } from '../../gql'

export const SubjectsQuery = graphql(`
  query SettingsSubjects {
    disciplinas(first: 100, orderBy: ["nome"]) {
      edges { node { id uuid nome nivel ativo quantidadeFaltasAceitaveis } }
    }
  }
`)

export const GradesQuery = graphql(`
  query SettingsGrades {
    classes(first: 100, orderBy: ["ordem"]) {
      edges {
        node {
          id uuid codigo nome nivel ordem ativo
          disciplinasAssociadas(first: 100) { edges { node { id quantidadeFaltasAceitaveis disciplina { id nome } } } }
        }
      }
    }
  }
`)

export const CoordinationsQuery = graphql(`
  query SettingsCoordinations {
    coordenacoesDistritais(first: 100) {
      edges {
        node {
          id uuid ativo observacoes
          distrito { id uuid name }
          coordenador { id username }
          tecnicoAdministrativo { id username }
          tecnicosOperacionais { id tecnico { id username } }
        }
      }
    }
  }
`)

export const CreateDisciplinaMutation = graphql(`
  mutation CreateDisciplinaSet($input: CreateDisciplinaMutationInput!) {
    createDisciplina(input: $input) { clientMutationId internalId }
  }
`)

export const CreateClasseMutation = graphql(`
  mutation CreateClasseSet($input: CreateClasseMutationInput!) {
    createClasse(input: $input) { clientMutationId internalId }
  }
`)

export const CreateCoordenacaoDistritalMutation = graphql(`
  mutation CreateCoordenacaoDistritalSet($input: CreateCoordenacaoDistritalMutationInput!) {
    createCoordenacaoDistrital(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateDisciplinaMutation = graphql(`
  mutation UpdateDisciplinaSet($input: UpdateDisciplinaMutationInput!) {
    updateDisciplina(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateClasseMutation = graphql(`
  mutation UpdateClasseSet($input: UpdateClasseMutationInput!) {
    updateClasse(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateCoordenacaoDistritalMutation = graphql(`
  mutation UpdateCoordenacaoDistritalSet($input: UpdateCoordenacaoDistritalMutationInput!) {
    updateCoordenacaoDistrital(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteDisciplinaMutation = graphql(`
  mutation DeleteDisciplinaSet($input: DeleteDisciplinaMutationInput!) {
    deleteDisciplina(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteClasseMutation = graphql(`
  mutation DeleteClasseSet($input: DeleteClasseMutationInput!) {
    deleteClasse(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteCoordenacaoDistritalMutation = graphql(`
  mutation DeleteCoordenacaoDistritalSet($input: DeleteCoordenacaoDistritalMutationInput!) {
    deleteCoordenacaoDistrital(input: $input) { clientMutationId internalId }
  }
`)

export const SchoolsQuery = graphql(`
  query SettingsSchools($first: Int, $offset: Int) {
    escolas(first: $first, offset: $offset, orderBy: ["nome"]) {
      totalCount
      edges { node { id uuid nome codigo nivel ativo distrito { id uuid name } localidade { id uuid name } } }
    }
  }
`)
export const CreateEscolaMutation = graphql(`
  mutation CreateEscolaSet($input: CreateEscolaMutationInput!) { createEscola(input: $input) { clientMutationId internalId } }
`)
export const UpdateEscolaMutation = graphql(`
  mutation UpdateEscolaSet($input: UpdateEscolaMutationInput!) { updateEscola(input: $input) { clientMutationId internalId } }
`)
export const DeleteEscolaMutation = graphql(`
  mutation DeleteEscolaSet($input: DeleteEscolaMutationInput!) { deleteEscola(input: $input) { clientMutationId internalId } }
`)
