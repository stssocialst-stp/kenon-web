import { graphql } from '../../gql'

export const PaymentPointsQuery = graphql(`
  query SettingsPaymentPoints {
    paymentPoint(isDeleted: false, first: 100, orderBy: ["name"]) {
      edges { node { id uuid name location { id uuid name type parent { id uuid name } } ppm { id username } } }
    }
  }
`)

export const PaymentPlansQuery = graphql(`
  query SettingsPaymentPlans {
    paymentPlan(isDeleted: false, first: 100, orderBy: ["code"]) {
      edges { node { id code name calculation benefitPlanId benefitPlanTypeName periodicity dateValidFrom dateValidTo jsonExt } }
    }
  }
`)

export const CalculationRulesQuery = graphql(`
  query CalculationRules {
    calculationRules { calculationRules { uuid calculationClassName description status } }
  }
`)

export const CreatePaymentPointMutation = graphql(`
  mutation CreatePaymentPointSet($input: CreatePaymentPointMutationInput!) { createPaymentPoint(input: $input) { clientMutationId internalId } }
`)
export const UpdatePaymentPointMutation = graphql(`
  mutation UpdatePaymentPointSet($input: UpdatePaymentPointMutationInput!) { updatePaymentPoint(input: $input) { clientMutationId internalId } }
`)
export const DeletePaymentPointMutation = graphql(`
  mutation DeletePaymentPointSet($input: DeletePaymentPointMutationInput!) { deletePaymentPoint(input: $input) { clientMutationId internalId } }
`)
export const CreatePaymentPlanMutation = graphql(`
  mutation CreatePaymentPlanSet($input: CreatePaymentPlanMutationInput!) { createPaymentPlan(input: $input) { clientMutationId internalId } }
`)
export const UpdatePaymentPlanMutation = graphql(`
  mutation UpdatePaymentPlanSet($input: UpdatePaymentPlanMutationInput!) { updatePaymentPlan(input: $input) { clientMutationId internalId } }
`)
export const DeletePaymentPlanMutation = graphql(`
  mutation DeletePaymentPlanSet($input: DeletePaymentPlanMutationInput!) { deletePaymentPlan(input: $input) { clientMutationId internalId } }
`)
