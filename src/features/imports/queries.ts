import { graphql } from '../../gql'

export const WorkflowsQuery = graphql(`
  query Workflows($group: String) { workflow(group: $group) { name group } }
`)

export const IndividualUploadHistoryQuery = graphql(`
  query IndividualUploadHistory($first: Int, $offset: Int) {
    individualDataUploadHistory(first: $first, offset: $offset, orderBy: ["-dateCreated"]) {
      totalCount
      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }
    }
  }
`)

export const BeneficiaryUploadHistoryQuery = graphql(`
  query BeneficiaryUploadHistory($plan: ID, $first: Int, $offset: Int) {
    beneficiaryDataUploadHistory(benefitPlan_Id: $plan, first: $first, offset: $offset, orderBy: ["-dateCreated"]) {
      totalCount
      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } benefitPlan { id code name } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }
    }
  }
`)
