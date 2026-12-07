import { graphql } from '../../gql'

/** Registry indicators for one location (or the whole country when $loc is null). */
export const RegistryIndicatorsQuery = graphql(`
  query RegistryIndicators($loc: String, $level: Int) {
    individuals: individual(first: 1, parentLocation: $loc, parentLocationLevel: $level) { totalCount }
    women: individual(first: 1, sex: "F", parentLocation: $loc, parentLocationLevel: $level) { totalCount }
    children: individual(first: 1, isChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }
    idProblems: individual(first: 1, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }
    groups: group(first: 1, isDeleted: false, parentLocation: $loc, parentLocationLevel: $level) { totalCount }
    groupsWithChild: group(first: 1, isDeleted: false, hasChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }
    groupIdProblems: group(first: 1, isDeleted: false, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }
  }
`)

export const InvoiceCountsQuery = graphql(`
  query InvoiceCounts {
    draft: invoice(status: A_0, isDeleted: false, first: 1) { totalCount }
    validated: invoice(status: A_1, isDeleted: false, first: 1) { totalCount }
    paid: invoice(status: A_2, isDeleted: false, first: 1) { totalCount }
    unpaid: invoice(status: A_6, isDeleted: false, first: 1) { totalCount }
    reconciled: invoice(status: A_7, isDeleted: false, first: 1) { totalCount }
    cancelled: invoice(status: A_3, isDeleted: false, first: 1) { totalCount }
  }
`)
