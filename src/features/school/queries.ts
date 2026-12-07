import { graphql } from '../../gql'

export const SchoolLookupsQuery = graphql(`
  query SchoolLookups {
    escolas(ativo: true, orderBy: ["nome"], first: 500) {
      edges { node { id uuid nome codigo distrito { id name } } }
    }
  }
`)

export const ModulosEducacionaisQuery = graphql(`
  query ModulosEducacionais($first: Int, $offset: Int, $search: String, $escolaId: String, $distritoId: String, $faixa: ModuloEducacionalFaixaDeFaltas) {
    modulosEducacionais(first: $first, offset: $offset, search: $search, escolaId: $escolaId, distritoId: $distritoId, faixaDeFaltas: $faixa, orderBy: ["nome"]) {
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
          aproveitamentoPrimeiroTrimestre
          dadosEscolaresCorrectos
          escolaridadeActual
          escola { id nome }
          escolaActual { id nome }
          classeQueFrequenta { id nome }
          aluno { id individual { id uuid } distrito { id name } }
        }
      }
    }
  }
`)
