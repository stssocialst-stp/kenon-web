import { graphql } from '../../gql'

export const SettingsLocationsQuery = graphql(`
  query SettingsLocations($type: String, $parentUuid: String, $first: Int, $offset: Int) {
    locations(type: $type, parent_Uuid: $parentUuid, orderBy: ["code"], first: $first, offset: $offset) {
      pageInfo { hasNextPage }
      edges { node { id uuid code name type malePopulation femalePopulation otherPopulation families parent { id uuid code name } } }
    }
  }
`)
export const CreateLocationMutation = graphql(`
  mutation CreateLocationSet($input: CreateLocationMutationInput!) { createLocation(input: $input) { clientMutationId internalId } }
`)
export const UpdateLocationMutation = graphql(`
  mutation UpdateLocationSet($input: UpdateLocationMutationInput!) { updateLocation(input: $input) { clientMutationId internalId } }
`)
export const DeleteLocationMutation = graphql(`
  mutation DeleteLocationSet($input: DeleteLocationMutationInput!) { deleteLocation(input: $input) { clientMutationId internalId } }
`)
