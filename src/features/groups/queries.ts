import { graphql } from '../../gql'

export const GroupListQuery = graphql(`
  query GroupList(
    $first: Int
    $offset: Int
    $search: String
    $orderBy: [String]
    $sex: String
    $parentLocation: String
    $parentLocationLevel: Int
    $hasChild: Boolean
    $isIdProblem: Boolean
  ) {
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
`)

export const GroupDetailQuery = graphql(`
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
`)

export const CreateGroupMutation = graphql(`
  mutation CreateGroup($input: CreateGroupMutationInput!) {
    createGroup(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateGroupMutation = graphql(`
  mutation UpdateGroup($input: UpdateGroupMutationInput!) {
    updateGroup(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteGroupMutation = graphql(`
  mutation DeleteGroup($input: DeleteGroupMutationInput!) {
    deleteGroup(input: $input) { clientMutationId internalId }
  }
`)

export const AddIndividualToGroupMutation = graphql(`
  mutation AddIndividualToGroup($input: CreateGroupIndividualMutationInput!) {
    addIndividualToGroup(input: $input) { clientMutationId internalId }
  }
`)

export const EditIndividualInGroupMutation = graphql(`
  mutation EditIndividualInGroup($input: UpdateGroupIndividualMutationInput!) {
    editIndividualInGroup(input: $input) { clientMutationId internalId }
  }
`)

export const RemoveIndividualFromGroupMutation = graphql(`
  mutation RemoveIndividualFromGroup($input: DeleteGroupIndividualMutationInput!) {
    removeIndividualFromGroup(input: $input) { clientMutationId internalId }
  }
`)
