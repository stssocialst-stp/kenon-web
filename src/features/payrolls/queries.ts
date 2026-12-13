import { graphql } from '../../gql'

export const PayrollListQuery = graphql(`
  query PayrollList(
    $first: Int
    $offset: Int
    $orderBy: [String]
    $search: String
    $statusIn: [PayrollStatus]
    $cycle: ID
    $plan: ID
    $method: String
  ) {
    payroll(
      first: $first
      offset: $offset
      orderBy: $orderBy
      name_Icontains: $search
      status_In: $statusIn
      paymentCycle_Id: $cycle
      paymentPlan_Id: $plan
      paymentMethod: $method
      isDeleted: false
    ) {
      totalCount
      edges {
        node {
          id
          uuid
          name
          status
          paymentMethod
          paymentDate
          dateCreated
          benefitPlanNameCode
          paymentCycle { id code }
          paymentPlan { id name }
          bistpSummary { total reconciled rejected pending skippedNib sendFailed }
        }
      }
    }
  }
`)

export const PayrollCountsQuery = graphql(`
  query PayrollCounts {
    pending: payroll(status_In: [PENDING_APPROVAL], isDeleted: false, first: 1) { totalCount }
    approved: payroll(status_In: [APPROVE_FOR_PAYMENT], isDeleted: false, first: 1) { totalCount }
    reconciled: payroll(status_In: [RECONCILED], isDeleted: false, first: 1) { totalCount }
    rejected: payroll(status_In: [REJECTED], isDeleted: false, first: 1) { totalCount }
  }
`)

export const PayrollFilterOptionsQuery = graphql(`
  query PayrollFilterOptions {
    paymentCycle(first: 100, orderBy: ["-startDate"], isDeleted: false) {
      edges { node { id uuid code startDate endDate } }
    }
  }
`)

export const PayrollDetailQuery = graphql(`
  query PayrollDetail($id: ID!) {
    payroll(id: $id, first: 1) {
      edges {
        node {
          id
          uuid
          name
          status
          paymentMethod
          paymentDate
          dateCreated
          dateUpdated
          dateValidFrom
          dateValidTo
          benefitPlanNameCode
          userCreated { username }
          paymentCycle { id code startDate endDate }
          paymentPlan { id name code }
          paymentPoint { id name location { id name } }
          bistpSummary { total reconciled rejected pending skippedNib sendFailed }
        }
      }
    }
  }
`)

export const PayrollSummaryQuery = graphql(`
  query PayrollSummary($payrollId: String!) {
    benefitsSummary(payrollId: $payrollId) { totalAmountDue totalAmountReceived }
  }
`)

export const PayrollBenefitsQuery = graphql(`
  query PayrollBenefits($payroll: UUID!, $first: Int, $offset: Int, $statusIn: [BenefitConsumptionStatus], $lastName: String) {
    benefitConsumptionByPayroll(payrollUuid: $payroll, first: $first, offset: $offset, status_In: $statusIn, individual_LastName_Icontains: $lastName, isDeleted: false) {
      totalCount
      edges {
        node {
          id
          code
          amount
          status
          receipt
          paymentDate
          jsonExt
          nia
          beneficiaryStatus
          individual { id uuid firstName lastName dob vulgo distrito numDocId nib jsonExt }
        }
      }
    }
  }
`)

export const RejectPayrollMutation = graphql(`
  mutation RejectPayroll($input: RejectPayrollMutationInput!) {
    rejectPayroll(input: $input) { clientMutationId internalId }
  }
`)

export const ClosePayrollMutation = graphql(`
  mutation ClosePayroll($input: ClosePayrollMutationInput!) {
    closePayroll(input: $input) { clientMutationId internalId }
  }
`)

export const PaymentCycleListQuery = graphql(`
  query PaymentCycleList($first: Int, $offset: Int, $search: String, $status: PaymentCycleStatus) {
    paymentCycle(first: $first, offset: $offset, code_Icontains: $search, status: $status, isDeleted: false, orderBy: ["-startDate"]) {
      totalCount
      edges {
        node {
          id
          uuid
          code
          startDate
          endDate
          status
          dateCreated
        }
      }
    }
  }
`)

export const PayrollFormOptionsQuery = graphql(`
  query PayrollFormOptions($benefitPlanId: String) {
    paymentPlan(benefitPlanId: $benefitPlanId, isDeleted: false, first: 50) {
      edges { node { id code name benefitPlanId periodicity } }
    }
    paymentPoint(isDeleted: false, first: 100) {
      edges { node { id name location { id name } } }
    }
    paymentCycle(first: 50, orderBy: ["-startDate"], isDeleted: false) {
      edges { node { id code startDate endDate status } }
    }
  }
`)

export const CreatePayrollMutation = graphql(`
  mutation CreatePayroll($input: CreatePayrollMutationInput!) {
    createPayroll(input: $input) { clientMutationId internalId }
  }
`)

export const UpdatePayrollPaymentDateMutation = graphql(`
  mutation UpdatePayrollPaymentDate($input: UpdatePayrollPaymentDateMutationInput!) {
    updatePayrollPaymentDate(input: $input) { clientMutationId internalId }
  }
`)

export const MakePaymentMutation = graphql(`
  mutation MakePaymentForPayroll($input: MakePaymentForPayrollMutationInput!) {
    makePaymentForPayroll(input: $input) { clientMutationId internalId }
  }
`)

export const ReconciliationUploadsQuery = graphql(`
  query ReconciliationUploads($payroll: ID, $first: Int, $offset: Int) {
    csvReconciliationUpload(payroll_Id: $payroll, first: $first, offset: $offset, orderBy: ["-dateCreated"]) {
      totalCount
      edges { node { id uuid fileName status error jsonExt dateCreated userCreated { username } } }
    }
  }
`)

export const CreatePaymentCycleMutation = graphql(`
  mutation CreatePaymentCycle($input: CreatePaymentCycleMutationInput!) { createPaymentCycle(input: $input) { clientMutationId internalId } }
`)

export const UpdatePaymentCycleMutation = graphql(`
  mutation UpdatePaymentCycle($input: UpdatePaymentCycleMutationInput!) { updatePaymentCycle(input: $input) { clientMutationId internalId } }
`)

export const DeletePayrollMutation = graphql(`
  mutation DeletePayroll($input: DeletePayrollMutationInput!) { deletePayroll(input: $input) { clientMutationId internalId } }
`)
