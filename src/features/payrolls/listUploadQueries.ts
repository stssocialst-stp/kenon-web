import { graphql } from '../../gql'

export const UploadPlansQuery = graphql(`
  query UploadPlans {
    benefitPlan(first: 100, isDeleted: false, orderBy: ["name"]) { edges { node { id code name } } }
  }
`)

export const UploadPayrollsQuery = graphql(`
  query UploadPayrolls {
    payroll(first: 100, isDeleted: false, orderBy: ["-dateCreated"]) { edges { node { id uuid name status } } }
  }
`)
