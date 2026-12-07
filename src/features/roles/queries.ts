import { graphql } from '../../gql'

export const RoleListQuery = graphql(`
  query RoleList($first: Int, $offset: Int, $str: String, $isBlocked: Boolean, $isSystem: Boolean) {
    role(first: $first, offset: $offset, str: $str, isBlocked: $isBlocked, isSystem: $isSystem, orderBy: ["name"]) {
      totalCount
      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom rights(first: 1) { totalCount } } }
    }
  }
`)

export const RoleDetailQuery = graphql(`
  query RoleDetail($uuid: String!) {
    role(uuid: $uuid, first: 1) {
      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom } }
    }
  }
`)

export const ModulesPermissionsQuery = graphql(`
  query ModulesPermissions { modulesPermissions { modulePermsList { moduleName permissions { permsName permsValue } } } }
`)

export const CreateRoleMutation = graphql(`
  mutation CreateRole($input: CreateRoleMutationInput!) { createRole(input: $input) { clientMutationId internalId } }
`)
export const UpdateRoleMutation = graphql(`
  mutation UpdateRole($input: UpdateRoleMutationInput!) { updateRole(input: $input) { clientMutationId internalId } }
`)
export const DuplicateRoleMutation = graphql(`
  mutation DuplicateRole($input: DuplicateRoleMutationInput!) { duplicateRole(input: $input) { clientMutationId internalId } }
`)
export const DeleteRoleMutation = graphql(`
  mutation DeleteRole($input: DeleteRoleMutationInput!) { deleteRole(input: $input) { clientMutationId internalId } }
`)

export const RoleRightsQuery = graphql(`
  query RoleRights($uuid: String!, $first: Int, $offset: Int) {
    roleRight(role_Uuid: $uuid, first: $first, offset: $offset) { totalCount edges { node { rightId } } }
  }
`)
