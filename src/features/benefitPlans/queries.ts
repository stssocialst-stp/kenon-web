import { graphql } from '../../gql'

export const BenefitPlanListQuery = graphql(`
  query BenefitPlanList(
    $first: Int
    $offset: Int
    $orderBy: [String]
    $search: String
    $type: BenefitPlanType
    $validFromGte: DateTime
    $validFromLte: DateTime
    $validFromGt: DateTime
    $validToGte: DateTime
    $validToLte: DateTime
    $validToLt: DateTime
  ) {
    benefitPlan(
      first: $first
      offset: $offset
      orderBy: $orderBy
      search: $search
      type: $type
      dateValidFrom_Gte: $validFromGte
      dateValidFrom_Lte: $validFromLte
      dateValidFrom_Gt: $validFromGt
      dateValidTo_Gte: $validToGte
      dateValidTo_Lte: $validToLte
      dateValidTo_Lt: $validToLt
      isDeleted: false
    ) {
      totalCount
      edges {
        node {
          id
          uuid
          code
          name
          type
          dateValidFrom
          dateValidTo
          maxBeneficiaries
          institution
          beneficiarySet(status: ACTIVE, isDeleted: false) {
            totalCount
          }
          groupbeneficiarySet(status: ACTIVE, isDeleted: false) {
            totalCount
          }
        }
      }
    }
  }
`)

export const BenefitPlanCountsQuery = graphql(`
  query BenefitPlanCounts($now: DateTime) {
    active: benefitPlan(dateValidFrom_Lte: $now, dateValidTo_Gte: $now, isDeleted: false, first: 1) {
      totalCount
    }
    upcoming: benefitPlan(dateValidFrom_Gt: $now, isDeleted: false, first: 1) {
      totalCount
    }
    ended: benefitPlan(dateValidTo_Lt: $now, isDeleted: false, first: 1) {
      totalCount
    }
    all: benefitPlan(isDeleted: false, first: 1) {
      totalCount
    }
  }
`)

export const BenefitPlanDetailQuery = graphql(`
  query BenefitPlanDetail($id: ID!) {
    benefitPlan(id: $id, first: 1) {
      edges {
        node {
          id
          uuid
          code
          name
          type
          dateValidFrom
          dateValidTo
          maxBeneficiaries
          ceilingPerBeneficiary
          institution
          description
          dateCreated
          dateUpdated
          hasPaymentPlans
        }
      }
    }
  }
`)

export const GroupBeneficiaryCountsQuery = graphql(`
  query GroupBeneficiaryCounts($plan: ID!) {
    all: groupBeneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }
    potential: groupBeneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }
    active: groupBeneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }
    graduated: groupBeneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }
    suspended: groupBeneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }
  }
`)

export const IndividualBeneficiaryCountsQuery = graphql(`
  query IndividualBeneficiaryCounts($plan: ID!) {
    all: beneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }
    potential: beneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }
    active: beneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }
    graduated: beneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }
    suspended: beneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }
  }
`)

export const GroupBeneficiaryListQuery = graphql(`
  query GroupBeneficiaryList(
    $plan: ID!
    $first: Int
    $offset: Int
    $status: GroupBeneficiaryStatus
    $code: String
    $parentLocation: String
    $parentLocationLevel: Int
  ) {
    groupBeneficiary(
      benefitPlan_Id: $plan
      first: $first
      offset: $offset
      status: $status
      group_Code_Icontains: $code
      parentLocation: $parentLocation
      parentLocationLevel: $parentLocationLevel
      isDeleted: false
      orderBy: ["group__code"]
    ) {
      totalCount
      edges {
        node {
          id
          uuid
          status
          dateValidFrom
          group {
            id
            uuid
            code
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
  }
`)

export const IndividualBeneficiaryListQuery = graphql(`
  query IndividualBeneficiaryList(
    $plan: ID!
    $first: Int
    $offset: Int
    $status: BeneficiaryStatus
    $lastName: String
    $parentLocation: String
    $parentLocationLevel: Int
  ) {
    beneficiary(
      benefitPlan_Id: $plan
      first: $first
      offset: $offset
      status: $status
      individual_LastName_Icontains: $lastName
      parentLocation: $parentLocation
      parentLocationLevel: $parentLocationLevel
      isDeleted: false
      orderBy: ["individual__last_name"]
    ) {
      totalCount
      edges {
        node {
          id
          uuid
          status
          dateValidFrom
          individual {
            id
            uuid
            firstName
            lastName
            dob
            sexo
            vulgo
            numDocId
            distrito
            jsonExt
          }
        }
      }
    }
  }
`)

export const BenefitPlanHistoryQuery = graphql(`
  query BenefitPlanHistory($id: ID!) {
    benefitPlanHistory(id: $id, orderBy: ["-version"], first: 50) {
      edges {
        node {
          id
          version
          name
          maxBeneficiaries
          dateValidFrom
          dateValidTo
          dateUpdated
          userUpdated {
            username
          }
        }
      }
    }
  }
`)

export const CreateBenefitPlanMutation = graphql(`
  mutation CreateBenefitPlan($input: CreateBenefitPlanMutationInput!) {
    createBenefitPlan(input: $input) { clientMutationId internalId }
  }
`)

export const BenefitPlanByMutationQuery = graphql(`
  query BenefitPlanByMutation($clientMutationId: String!) {
    benefitPlan(clientMutationId: $clientMutationId, first: 1) { edges { node { id } } }
  }
`)

export const BenefitPlanCodeQuery = graphql(`
  query BenefitPlanCode($code: String!) {
    benefitPlan(code: $code, isDeleted: false, first: 1) { totalCount }
  }
`)

export const CreateBeneficiaryMutation = graphql(`
  mutation CreateBeneficiary($input: CreateBeneficiaryMutationInput!) { createBeneficiary(input: $input) { clientMutationId internalId } }
`)
export const UpdateBeneficiaryMutation = graphql(`
  mutation UpdateBeneficiary($input: UpdateBeneficiaryMutationInput!) { updateBeneficiary(input: $input) { clientMutationId internalId } }
`)
export const CreateGroupBeneficiaryMutation = graphql(`
  mutation CreateGroupBeneficiary($input: CreateGroupBeneficiaryMutationInput!) { createGroupBeneficiary(input: $input) { clientMutationId internalId } }
`)
export const UpdateGroupBeneficiaryMutation = graphql(`
  mutation UpdateGroupBeneficiary($input: UpdateGroupBeneficiaryMutationInput!) { updateGroupBeneficiary(input: $input) { clientMutationId internalId } }
`)

export const UpdateBenefitPlanMutation = graphql(`
  mutation UpdateBenefitPlan($input: UpdateBenefitPlanMutationInput!) { updateBenefitPlan(input: $input) { clientMutationId internalId } }
`)

export const DeleteBenefitPlanMutation = graphql(`
  mutation DeleteBenefitPlan($input: DeleteBenefitPlanMutationInput!) { deleteBenefitPlan(input: $input) { clientMutationId internalId } }
`)

export const CloseBenefitPlanMutation = graphql(`
  mutation CloseBenefitPlan($input: CloseBenefitPlanMutationInput!) { closeBenefitPlan(input: $input) { clientMutationId internalId } }
`)

/** Same exports as the legacy frontend; the result is a file id for /api/core/fetch_export. */
export const BeneficiaryExportQuery = graphql(`
  query BeneficiaryExport($plan: ID!, $status: BeneficiaryStatus, $lastName: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {
    beneficiaryExport(benefitPlan_Id: $plan, status: $status, individual_LastName_Icontains: $lastName, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)
  }
`)

export const GroupBeneficiaryExportQuery = graphql(`
  query GroupBeneficiaryExport($plan: ID!, $status: GroupBeneficiaryStatus, $code: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {
    groupBeneficiaryExport(benefitPlan_Id: $plan, status: $status, group_Code_Icontains: $code, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)
  }
`)
