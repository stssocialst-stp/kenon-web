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

export const BillDetailQuery = graphql(`
  query BillDetail($id: ID!) {
    bill(id: $id, first: 1) {
      edges { node {
        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal
        dateBill dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty
        dateCreated dateUpdated userCreated { username } userUpdated { username }
        lineItemsBill(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }
        paymentsBill(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }
      } }
    }
  }
`)

export const InvoiceDetailQuery = graphql(`
  query InvoiceDetail($id: ID!) {
    invoice(id: $id, first: 1) {
      edges { node {
        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal
        dateInvoice dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty
        dateCreated dateUpdated userCreated { username } userUpdated { username }
        lineItems(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }
        payments(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }
      } }
    }
  }
`)

export const DeleteBillMutation = graphql(`
  mutation DeleteBill($input: DeleteBillMutationInput!) { deleteBill(input: $input) { clientMutationId internalId } }
`)

export const DeleteInvoiceMutation = graphql(`
  mutation DeleteInvoice($input: DeleteInvoiceMutationInput!) { deleteInvoice(input: $input) { clientMutationId internalId } }
`)

/** Payments registered in the payment_invoice module for a bill/invoice — the only payment type carrying reconciliationStatus. */
export const PaymentInvoicesBySubjectQuery = graphql(`
  query PaymentInvoicesBySubject($subject: UUID!) {
    paymentInvoice(subjectIds: [$subject], first: 100, isDeleted: false, orderBy: ["-datePayment"]) {
      edges { node { id codeTp codeExt codeReceipt label reconciliationStatus fees amountReceived datePayment paymentOrigin payerRef payerName } }
    }
  }
`)
