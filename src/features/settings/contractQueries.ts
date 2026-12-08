import { graphql } from '../../gql'

export const ContractsQuery = graphql(`
  query SettingsContracts {
    contract(first: 100, orderBy: ["-dateCreated"], isDeleted: false) {
      edges { node { id code state amountDue amountNotified paymentReference dateValidFrom dateValidTo datePaymentDue amendment policyHolder { id code tradeName } } }
    }
  }
`)
export const PolicyHoldersQuery = graphql(`
  query PolicyHolders {
    policyHolder(first: 100, isDeleted: false, orderBy: ["code"]) { edges { node { id code tradeName } } }
  }
`)
export const CreateContractMutation = graphql(`
  mutation CreateContractSet($input: CreateContractMutationInput!) { createContract(input: $input) { clientMutationId internalId } }
`)
export const UpdateContractMutation = graphql(`
  mutation UpdateContractSet($input: UpdateContractMutationInput!) { updateContract(input: $input) { clientMutationId internalId } }
`)
export const DeleteContractMutation = graphql(`
  mutation DeleteContractSet($input: DeleteContractMutationInput!) { deleteContract(input: $input) { clientMutationId internalId } }
`)
export const SubmitContractMutation = graphql(`
  mutation SubmitContractSet($input: SubmitContractMutationInput!) { submitContract(input: $input) { clientMutationId internalId } }
`)
export const ApproveContractMutation = graphql(`
  mutation ApproveContractSet($input: ApproveContractMutationInput!) { approveContract(input: $input) { clientMutationId internalId } }
`)
export const CounterContractMutation = graphql(`
  mutation CounterContractSet($input: CounterContractMutationInput!) { counterContract(input: $input) { clientMutationId internalId } }
`)
