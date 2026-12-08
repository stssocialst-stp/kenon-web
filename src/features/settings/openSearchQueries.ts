import { graphql } from '../../gql'

export const DashboardsQuery = graphql(`
  query OpenSearchDashboards {
    opensearchDashboard(first: 100, orderBy: ["name"]) {
      edges { node { id uuid name url synchDisabled dateUpdated } }
    }
  }
`)
export const UpdateDashboardMutation = graphql(`
  mutation UpdateDashboardSet($input: UpdateOpenSearchDashboardMutationInput!) { updateDashboard(input: $input) { clientMutationId internalId } }
`)
