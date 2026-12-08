import { graphql } from '../../gql'

export const InvoiceListQuery = graphql(`
  query InvoiceList($first: Int, $offset: Int, $code: String, $status: InvoiceStatus) {
    invoice(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: ["-dateInvoice"]) {
      totalCount
      edges {
        node {
          id
          code
          codeExt
          dateInvoice
          dateDue
          datePayed
          amountTotal
          currencyCode
          status
          subjectTypeName
          subject
          thirdpartyTypeName
          thirdparty
          paymentReference
        }
      }
    }
  }
`)

export const BillListQuery = graphql(`
  query BillList($first: Int, $offset: Int, $code: String, $status: BillStatus) {
    bill(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: ["-dateBill"]) {
      totalCount
      edges {
        node {
          id
          code
          codeExt
          dateBill
          dateDue
          datePayed
          amountTotal
          currencyCode
          status
          subjectTypeName
          subject
          thirdpartyTypeName
          thirdparty
          paymentReference
        }
      }
    }
  }
`)

export const CreateInvoicePaymentMutation = graphql(`
  mutation CreateInvoicePayment($input: CreateInvoicePaymentMutationInput!) { createInvoicePayment(input: $input) { clientMutationId internalId } }
`)
export const CreateBillPaymentMutation = graphql(`
  mutation CreateBillPayment($input: CreateBillPaymentMutationInput!) { createBillPayment(input: $input) { clientMutationId internalId } }
`)
