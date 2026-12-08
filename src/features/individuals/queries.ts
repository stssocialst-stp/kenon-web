import { graphql } from '../../gql'

export const IndividualListQuery = graphql(`
  query IndividualList(
    $first: Int
    $offset: Int
    $search: String
    $orderBy: [String]
    $sex: String
    $parentLocation: String
    $parentLocationLevel: Int
    $isIdProblem: Boolean
    $isChild: Boolean
    $isDeleted: Boolean = false
  ) {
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
`)

export const IndividualDetailQuery = graphql(`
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
`)

export const IndividualByMutationQuery = graphql(`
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
`)

export const IndividualHistoryQuery = graphql(`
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
`)

export const GroupMembersQuery = graphql(`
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
`)

export const CreateIndividualMutation = graphql(`
  mutation CreateIndividual($input: CreateIndividualMutationInput!) {
    createIndividual(input: $input) {
      clientMutationId
      internalId
    }
  }
`)

export const UpdateIndividualMutation = graphql(`
  mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {
    updateIndividual(input: $input) {
      clientMutationId
      internalId
    }
  }
`)

export const DeleteIndividualMutation = graphql(`
  mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {
    deleteIndividual(input: $input) {
      clientMutationId
      internalId
    }
  }
`)

export const DuplicateCandidatesQuery = graphql(`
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
`)

export const UndoDeleteIndividualMutation = graphql(`
  mutation UndoDeleteIndividual($input: UndoDeleteIndividualMutationInput!) { undoDeleteIndividual(input: $input) { clientMutationId internalId } }
`)
