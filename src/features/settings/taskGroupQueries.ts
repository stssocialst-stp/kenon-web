import { graphql } from '../../gql'

export const TaskGroupsQuery = graphql(`
  query SettingsTaskGroups {
    taskGroup(isDeleted: false, first: 100, orderBy: ["code"]) {
      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username } } } } } }
    }
  }
`)
export const CreateTaskGroupMutation = graphql(`
  mutation CreateTaskGroupSet($input: CreateTaskGroupMutationInput!) { createTaskGroup(input: $input) { clientMutationId internalId } }
`)
export const UpdateTaskGroupMutation = graphql(`
  mutation UpdateTaskGroupSet($input: UpdateTaskGroupMutationInput!) { updateTaskGroup(input: $input) { clientMutationId internalId } }
`)
export const DeleteTaskGroupMutation = graphql(`
  mutation DeleteTaskGroupSet($input: DeleteTaskGroupMutationInput!) { deleteTaskGroup(input: $input) { clientMutationId internalId } }
`)
