import { graphql } from '../../gql'

export const EtlServicesQuery = graphql(`
  query EtlServices { etlServicesByServiceName { etlServices { nameOfService } } }
`)
export const RunEtlMutation = graphql(`
  mutation RunEtl($input: ETLServiceMutationInput!) { etlServiceMutation(input: $input) { clientMutationId internalId } }
`)
