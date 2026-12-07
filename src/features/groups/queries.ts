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
            jsonExt
          }
        }
      }
    }
  }
`)
