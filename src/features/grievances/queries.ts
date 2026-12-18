import { graphql } from '../../gql'

export const TicketLookupsQuery = graphql(`
  query TicketLookups {
    ticketPriorities(ativo: true, orderBy: ["ordem"]) {
      edges { node { id uuid codigo nome ordem } }
    }
    ticketCategories(ativo: true, orderBy: ["nome"]) {
      edges { node { id uuid codigo nome parent { id uuid } } }
    }
    ticketChannels(ativo: true, orderBy: ["nome"]) {
      edges { node { id uuid codigo nome } }
    }
    ticketFlags(ativo: true, orderBy: ["nome"]) {
      edges { node { id uuid codigo nome } }
    }
  }
`)

export const TicketListQuery = graphql(`
  query TicketList(
    $first: Int
    $offset: Int
    $orderBy: [String]
    $search: String
    $statusIn: [TicketStatus]
    $priorityId: ID
    $categoryId: ID
    $channelId: ID
    $flagsId: ID
    $myQueue: Boolean
    $involvesChildren: Boolean
    $isAnonymous: Boolean
    $functionalAreaId: ID
    $reporterDistrictId: ID
    $attendingStaffId: ID
  ) {
    tickets(
      first: $first
      offset: $offset
      orderBy: $orderBy
      search: $search
      status_In: $statusIn
      priorityId: $priorityId
      categoryId: $categoryId
      channelId: $channelId
      flagsId: $flagsId
      myQueue: $myQueue
      involvesChildren: $involvesChildren
      isAnonymous: $isAnonymous
      functionalAreaId: $functionalAreaId
      reporterDistrictId: $reporterDistrictId
      attendingStaff_Id: $attendingStaffId
    ) {
      totalCount
      edges {
        node {
          id
          code
          title
          description
          status
          dateCreated
          dueDate
          isAnonymous
          reporterName
          reporterFirstName
          reporterLastName
          priority { id uuid codigo nome ordem }
          category { id uuid nome }
          channel { id uuid nome }
          attendingStaff { id username }
        }
      }
    }
  }
`)

export const TicketCountsQuery = graphql(`
  query TicketCounts {
    mine: tickets(myQueue: true, first: 1) { totalCount }
    received: tickets(status_In: [RECEIVED], first: 1) { totalCount }
    pending: tickets(status_In: [OPEN, IN_PROGRESS], first: 1) { totalCount }
    resolved: tickets(status_In: [RESOLVED], first: 1) { totalCount }
    closed: tickets(status_In: [CLOSED, REJECTED], first: 1) { totalCount }
  }
`)

export const TicketDetailQuery = graphql(`
  query TicketDetail($id: ID!) {
    tickets(id: $id, first: 1) {
      edges {
        node {
          id
          code
          title
          description
          status
          resolutionAgreements
          dateCreated
          dateUpdated
          dateOfIncident
          dueDate
          isAnonymous
          involvesChildren
          reporterId
          reporterTypeName
          reporterName
          reporterFirstName
          reporterLastName
          reporterPhone
          reporterIdNumber
          reporterLocality
          reporterDistrict { id uuid name }
          reporterNia
          reporterGender
          reporterDob
          reporterOtherContact
          functionalArea { id name }
          admittedBy { username }
          admissionDate
          rejectionReason
          resolutionDate
          resolvedBy { username }
          involvedParties { edges { node { id nome } } }
          priority { id uuid codigo nome ordem }
          category { id uuid nome parent { id nome } }
          channel { id uuid nome }
          flags { id uuid nome }
          attendingStaff { id username }
          userCreated { username }
          attachmentsCount
        }
      }
    }
  }
`)

export const TicketByMutationQuery = graphql(`
  query TicketByMutation($clientMutationId: String!) {
    tickets(clientMutationId: $clientMutationId, first: 1) {
      edges { node { id } }
    }
  }
`)

export const TicketCommentsQuery = graphql(`
  query TicketComments($ticket: ID!) {
    comments(ticket_Id: $ticket, orderBy: ["-dateCreated"], first: 100) {
      edges {
        node {
          id
          comment
          isResolution
          dateCreated
          commenterFirstName
          commenterLastName
          userCreated { username }
        }
      }
    }
  }
`)

export const CreateTicketMutation = graphql(`
  mutation CreateTicket($input: CreateTicketMutationInput!) {
    createTicket(input: $input) { clientMutationId internalId }
  }
`)

export const UpdateTicketMutation = graphql(`
  mutation UpdateTicket($input: UpdateTicketMutationInput!) {
    updateTicket(input: $input) { clientMutationId internalId }
  }
`)

export const CreateCommentMutation = graphql(`
  mutation CreateComment($input: CreateCommentMutationInput!) {
    createComment(input: $input) { clientMutationId internalId }
  }
`)

export const AdmitTicketMutation = graphql(`
  mutation AdmitTicket($input: AdmitTicketMutationInput!) {
    admitTicket(input: $input) { clientMutationId internalId }
  }
`)

export const ResolveTicketMutation = graphql(`
  mutation ResolveTicket($input: ResolveTicketMutationInput!) {
    resolveTicket(input: $input) { clientMutationId internalId }
  }
`)

export const ReopenTicketMutation = graphql(`
  mutation ReopenTicket($input: ReopenTicketMutationInput!) {
    reopenTicket(input: $input) { clientMutationId internalId }
  }
`)

export const RejectTicketMutation = graphql(`
  mutation RejectTicket($input: RejectTicketMutationInput!) {
    rejectTicket(input: $input) { clientMutationId internalId }
  }
`)

export const FunctionalAreasQuery = graphql(`
  query FunctionalAreas {
    role(first: 100, isBlocked: false) { edges { node { id uuid name } } }
  }
`)

export const InvolvedPartiesQuery = graphql(`
  query InvolvedParties {
    ticketInvolvedParties(first: 100, ativo: true) { edges { node { id codigo nome } } }
  }
`)

export const TicketAttachmentsQuery = graphql(`
  # ticketAttachments(ticket_Id:) always fails on the server (its resolver reads a "ticket_id" argument that does
  # not exist): read them through the ticket instead.
  query TicketAttachments($ticket: ID!) {
    tickets(id: $ticket, first: 1) { edges { node { id attachments(first: 100) {
      edges { node { id title filename mime date generalType url predefinedType { id ticketAttachmentType } } }
    } } } }
  }
`)

export const TicketAttachmentDocumentQuery = graphql(`
  query TicketAttachmentDocument($ticket: ID!, $id: ID!) {
    tickets(id: $ticket, first: 1) { edges { node { id attachments(id: $id, first: 1) { edges { node { id filename mime document } } } } } }
  }
`)

export const TicketAttachmentTypesQuery = graphql(`
  query TicketAttachmentTypes {
    ticketAttachmentType(ticketGeneralType: FILE, first: 50) { edges { node { id ticketAttachmentType validityTo } } }
  }
`)

export const CreateTicketAttachmentMutation = graphql(`
  mutation CreateTicketAttachment($input: CreateTicketAttachmentMutationInput!) {
    createTicketAttachment(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketAttachmentMutation = graphql(`
  mutation DeleteTicketAttachment($input: DeleteTicketAttachmentMutationInput!) {
    deleteTicketAttachment(input: $input) { clientMutationId internalId }
  }
`)

export const DeleteTicketMutation = graphql(`
  mutation DeleteTicket($input: DeleteTicketMutationInput!) {
    deleteTicket(input: $input) { clientMutationId internalId }
  }
`)

export const StaffUsersQuery = graphql(`
  query StaffUsers($first: Int, $offset: Int) {
    users(first: $first, offset: $offset, orderBy: ["iUser__last_name"]) {
      totalCount
      edges { node { id username iUser { otherNames lastName } } }
    }
  }
`)
