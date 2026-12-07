import { graphql } from '../../gql'

export const UserListQuery = graphql(`
  query UserList($first: Int, $offset: Int, $str: String, $roleId: Int, $districtId: Int, $showDeleted: Boolean) {
    users(first: $first, offset: $offset, str: $str, roleId: $roleId, districtId: $districtId, showDeleted: $showDeleted, orderBy: ["iUser__last_name"]) {
      totalCount
      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }
    }
  }
`)

export const UserDetailQuery = graphql(`
  query UserDetail($id: ID!) {
    users(id: $id, first: 1) {
      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }
    }
  }
`)

export const CreateUserMutation = graphql(`
  mutation CreateUser($input: CreateUserMutationInput!) { createUser(input: $input) { clientMutationId internalId } }
`)
export const UpdateUserMutation = graphql(`
  mutation UpdateUser($input: UpdateUserMutationInput!) { updateUser(input: $input) { clientMutationId internalId } }
`)
export const DeleteUserMutation = graphql(`
  mutation DeleteUser($input: DeleteUserMutationInput!) { deleteUser(input: $input) { clientMutationId internalId } }
`)
