/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query MutationLogStatus($clientMutationId: String!) {\n    mutationLogs(clientMutationId: $clientMutationId) {\n      edges {\n        node {\n          id\n          status\n          error\n          clientMutationId\n          clientMutationLabel\n          jsonExt\n        }\n      }\n    }\n  }\n": typeof types.MutationLogStatusDocument,
    "\n      mutation TestDelete($input: DeleteIndividualMutationInput!) {\n        deleteIndividual(input: $input) {\n          clientMutationId\n        }\n      }\n    ": typeof types.TestDeleteDocument,
    "\n  mutation RefreshSession {\n    refreshToken {\n      refreshExpiresIn\n    }\n  }\n": typeof types.RefreshSessionDocument,
    "\n  mutation CsrfToken {\n    getCsrfToken {\n      csrfToken\n    }\n  }\n": typeof types.CsrfTokenDocument,
    "\n  mutation Login($username: String!, $password: String!) {\n    tokenAuth(username: $username, password: $password) {\n      refreshExpiresIn\n    }\n  }\n": typeof types.LoginDocument,
    "\n  mutation Logout {\n    deleteTokenCookie {\n      deleted\n    }\n    deleteRefreshTokenCookie {\n      deleted\n    }\n  }\n": typeof types.LogoutDocument,
    "\n  mutation RequestPasswordReset($input: ResetPasswordMutationInput!) {\n    resetPassword(input: $input) {\n      success\n      error\n    }\n  }\n": typeof types.RequestPasswordResetDocument,
    "\n  mutation SetNewPassword($input: SetPasswordMutationInput!) {\n    setPassword(input: $input) {\n      success\n      error\n    }\n  }\n": typeof types.SetNewPasswordDocument,
    "\n  query BenefitPlanList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $type: BenefitPlanType\n    $validFromGte: DateTime\n    $validFromLte: DateTime\n    $validFromGt: DateTime\n    $validToGte: DateTime\n    $validToLte: DateTime\n    $validToLt: DateTime\n  ) {\n    benefitPlan(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      search: $search\n      type: $type\n      dateValidFrom_Gte: $validFromGte\n      dateValidFrom_Lte: $validFromLte\n      dateValidFrom_Gt: $validFromGt\n      dateValidTo_Gte: $validToGte\n      dateValidTo_Lte: $validToLte\n      dateValidTo_Lt: $validToLt\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n          dateValidFrom\n          dateValidTo\n          maxBeneficiaries\n          institution\n          beneficiarySet(status: ACTIVE, isDeleted: false) {\n            totalCount\n          }\n          groupbeneficiarySet(status: ACTIVE, isDeleted: false) {\n            totalCount\n          }\n        }\n      }\n    }\n  }\n": typeof types.BenefitPlanListDocument,
    "\n  query BenefitPlanCounts($now: DateTime) {\n    active: benefitPlan(dateValidFrom_Lte: $now, dateValidTo_Gte: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    upcoming: benefitPlan(dateValidFrom_Gt: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    ended: benefitPlan(dateValidTo_Lt: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    all: benefitPlan(isDeleted: false, first: 1) {\n      totalCount\n    }\n  }\n": typeof types.BenefitPlanCountsDocument,
    "\n  query BenefitPlanDetail($id: ID!) {\n    benefitPlan(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n          dateValidFrom\n          dateValidTo\n          maxBeneficiaries\n          ceilingPerBeneficiary\n          institution\n          description\n          dateCreated\n          dateUpdated\n          hasPaymentPlans\n        }\n      }\n    }\n  }\n": typeof types.BenefitPlanDetailDocument,
    "\n  query GroupBeneficiaryCounts($plan: ID!) {\n    all: groupBeneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }\n    potential: groupBeneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }\n    active: groupBeneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }\n    graduated: groupBeneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }\n    suspended: groupBeneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }\n  }\n": typeof types.GroupBeneficiaryCountsDocument,
    "\n  query IndividualBeneficiaryCounts($plan: ID!) {\n    all: beneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }\n    potential: beneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }\n    active: beneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }\n    graduated: beneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }\n    suspended: beneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }\n  }\n": typeof types.IndividualBeneficiaryCountsDocument,
    "\n  query GroupBeneficiaryList(\n    $plan: ID!\n    $first: Int\n    $offset: Int\n    $status: GroupBeneficiaryStatus\n    $code: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n  ) {\n    groupBeneficiary(\n      benefitPlan_Id: $plan\n      first: $first\n      offset: $offset\n      status: $status\n      group_Code_Icontains: $code\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isDeleted: false\n      orderBy: [\"group__code\"]\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          status\n          dateValidFrom\n          group {\n            id\n            uuid\n            code\n            location {\n              id\n              name\n              type\n              parent {\n                id\n                name\n                type\n              }\n            }\n            head {\n              id\n              uuid\n              firstName\n              lastName\n              dob\n              sexo\n              vulgo\n              numDocId\n              jsonExt\n            }\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupBeneficiaryListDocument,
    "\n  query IndividualBeneficiaryList(\n    $plan: ID!\n    $first: Int\n    $offset: Int\n    $status: BeneficiaryStatus\n    $lastName: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n  ) {\n    beneficiary(\n      benefitPlan_Id: $plan\n      first: $first\n      offset: $offset\n      status: $status\n      individual_LastName_Icontains: $lastName\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isDeleted: false\n      orderBy: [\"individual__last_name\"]\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          status\n          dateValidFrom\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            distrito\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualBeneficiaryListDocument,
    "\n  query BenefitPlanHistory($id: ID!) {\n    benefitPlanHistory(id: $id, orderBy: [\"-version\"], first: 50) {\n      edges {\n        node {\n          id\n          version\n          name\n          maxBeneficiaries\n          dateValidFrom\n          dateValidTo\n          dateUpdated\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n": typeof types.BenefitPlanHistoryDocument,
    "\n  mutation CreateBenefitPlan($input: CreateBenefitPlanMutationInput!) {\n    createBenefitPlan(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateBenefitPlanDocument,
    "\n  query BenefitPlanByMutation($clientMutationId: String!) {\n    benefitPlan(clientMutationId: $clientMutationId, first: 1) { edges { node { id } } }\n  }\n": typeof types.BenefitPlanByMutationDocument,
    "\n  query BenefitPlanCode($code: String!) {\n    benefitPlan(code: $code, isDeleted: false, first: 1) { totalCount }\n  }\n": typeof types.BenefitPlanCodeDocument,
    "\n  mutation CreateBeneficiary($input: CreateBeneficiaryMutationInput!) { createBeneficiary(input: $input) { clientMutationId internalId } }\n": typeof types.CreateBeneficiaryDocument,
    "\n  mutation UpdateBeneficiary($input: UpdateBeneficiaryMutationInput!) { updateBeneficiary(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateBeneficiaryDocument,
    "\n  mutation CreateGroupBeneficiary($input: CreateGroupBeneficiaryMutationInput!) { createGroupBeneficiary(input: $input) { clientMutationId internalId } }\n": typeof types.CreateGroupBeneficiaryDocument,
    "\n  mutation UpdateGroupBeneficiary($input: UpdateGroupBeneficiaryMutationInput!) { updateGroupBeneficiary(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateGroupBeneficiaryDocument,
    "\n  mutation UpdateBenefitPlan($input: UpdateBenefitPlanMutationInput!) { updateBenefitPlan(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateBenefitPlanDocument,
    "\n  mutation DeleteBenefitPlan($input: DeleteBenefitPlanMutationInput!) { deleteBenefitPlan(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteBenefitPlanDocument,
    "\n  mutation CloseBenefitPlan($input: CloseBenefitPlanMutationInput!) { closeBenefitPlan(input: $input) { clientMutationId internalId } }\n": typeof types.CloseBenefitPlanDocument,
    "\n  query BeneficiaryExport($plan: ID!, $status: BeneficiaryStatus, $lastName: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {\n    beneficiaryExport(benefitPlan_Id: $plan, status: $status, individual_LastName_Icontains: $lastName, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)\n  }\n": typeof types.BeneficiaryExportDocument,
    "\n  query GroupBeneficiaryExport($plan: ID!, $status: GroupBeneficiaryStatus, $code: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {\n    groupBeneficiaryExport(benefitPlan_Id: $plan, status: $status, group_Code_Icontains: $code, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)\n  }\n": typeof types.GroupBeneficiaryExportDocument,
    "\n  query Locations($type: String, $parentUuid: String) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"name\"]) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n        }\n      }\n    }\n  }\n": typeof types.LocationsDocument,
    "\n  query TicketLookups {\n    ticketPriorities(ativo: true, orderBy: [\"ordem\"]) {\n      edges { node { id uuid codigo nome ordem } }\n    }\n    ticketCategories(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome parent { id uuid } } }\n    }\n    ticketChannels(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n    ticketFlags(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n  }\n": typeof types.TicketLookupsDocument,
    "\n  query TicketList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $statusIn: [TicketStatus]\n    $priorityId: ID\n    $categoryId: ID\n    $channelId: ID\n    $flagsId: ID\n    $myQueue: Boolean\n    $involvesChildren: Boolean\n    $isAnonymous: Boolean\n    $functionalAreaId: ID\n    $reporterDistrictId: ID\n    $attendingStaffId: ID\n  ) {\n    tickets(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      search: $search\n      status_In: $statusIn\n      priorityId: $priorityId\n      categoryId: $categoryId\n      channelId: $channelId\n      flagsId: $flagsId\n      myQueue: $myQueue\n      involvesChildren: $involvesChildren\n      isAnonymous: $isAnonymous\n      functionalAreaId: $functionalAreaId\n      reporterDistrictId: $reporterDistrictId\n      attendingStaff_Id: $attendingStaffId\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          title\n          description\n          status\n          dateCreated\n          dueDate\n          isAnonymous\n          reporterName\n          reporterFirstName\n          reporterLastName\n          priority { id uuid codigo nome ordem }\n          category { id uuid nome }\n          channel { id uuid nome }\n          attendingStaff { id username }\n        }\n      }\n    }\n  }\n": typeof types.TicketListDocument,
    "\n  query TicketCounts {\n    mine: tickets(myQueue: true, first: 1) { totalCount }\n    received: tickets(status_In: [RECEIVED], first: 1) { totalCount }\n    pending: tickets(status_In: [OPEN, IN_PROGRESS], first: 1) { totalCount }\n    resolved: tickets(status_In: [RESOLVED], first: 1) { totalCount }\n    closed: tickets(status_In: [CLOSED, REJECTED], first: 1) { totalCount }\n  }\n": typeof types.TicketCountsDocument,
    "\n  query TicketDetail($id: ID!) {\n    tickets(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          code\n          title\n          description\n          status\n          resolutionAgreements\n          dateCreated\n          dateUpdated\n          dateOfIncident\n          dueDate\n          isAnonymous\n          involvesChildren\n          reporterId\n          reporterTypeName\n          reporterName\n          reporterFirstName\n          reporterLastName\n          reporterPhone\n          reporterIdNumber\n          reporterLocality\n          reporterDistrict { id uuid name }\n          reporterNia\n          reporterGender\n          reporterDob\n          reporterOtherContact\n          functionalArea { id name }\n          admittedBy { username }\n          admissionDate\n          rejectionReason\n          resolutionDate\n          resolvedBy { username }\n          involvedParties { edges { node { id nome } } }\n          priority { id uuid codigo nome ordem }\n          category { id uuid nome parent { id nome } }\n          channel { id uuid nome }\n          flags { id uuid nome }\n          attendingStaff { id username }\n          userCreated { username }\n          attachmentsCount\n        }\n      }\n    }\n  }\n": typeof types.TicketDetailDocument,
    "\n  query TicketByMutation($clientMutationId: String!) {\n    tickets(clientMutationId: $clientMutationId, first: 1) {\n      edges { node { id } }\n    }\n  }\n": typeof types.TicketByMutationDocument,
    "\n  query TicketComments($ticket: ID!) {\n    comments(ticket_Id: $ticket, orderBy: [\"-dateCreated\"], first: 100) {\n      edges {\n        node {\n          id\n          comment\n          isResolution\n          dateCreated\n          commenterFirstName\n          commenterLastName\n          userCreated { username }\n        }\n      }\n    }\n  }\n": typeof types.TicketCommentsDocument,
    "\n  mutation CreateTicket($input: CreateTicketMutationInput!) {\n    createTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketDocument,
    "\n  mutation UpdateTicket($input: UpdateTicketMutationInput!) {\n    updateTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketDocument,
    "\n  mutation CreateComment($input: CreateCommentMutationInput!) {\n    createComment(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateCommentDocument,
    "\n  mutation AdmitTicket($input: AdmitTicketMutationInput!) {\n    admitTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.AdmitTicketDocument,
    "\n  mutation ResolveTicket($input: ResolveTicketMutationInput!) {\n    resolveTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.ResolveTicketDocument,
    "\n  mutation ReopenTicket($input: ReopenTicketMutationInput!) {\n    reopenTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.ReopenTicketDocument,
    "\n  mutation RejectTicket($input: RejectTicketMutationInput!) {\n    rejectTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.RejectTicketDocument,
    "\n  query FunctionalAreas {\n    role(first: 100, isBlocked: false) { edges { node { id uuid name } } }\n  }\n": typeof types.FunctionalAreasDocument,
    "\n  query InvolvedParties {\n    ticketInvolvedParties(first: 100, ativo: true) { edges { node { id codigo nome } } }\n  }\n": typeof types.InvolvedPartiesDocument,
    "\n  # ticketAttachments(ticket_Id:) always fails on the server (its resolver reads a \"ticket_id\" argument that does\n  # not exist): read them through the ticket instead.\n  query TicketAttachments($ticket: ID!) {\n    tickets(id: $ticket, first: 1) { edges { node { id attachments(first: 100) {\n      edges { node { id title filename mime date generalType url predefinedType { id ticketAttachmentType } } }\n    } } } }\n  }\n": typeof types.TicketAttachmentsDocument,
    "\n  query TicketAttachmentDocument($ticket: ID!, $id: ID!) {\n    tickets(id: $ticket, first: 1) { edges { node { id attachments(id: $id, first: 1) { edges { node { id filename mime document } } } } } }\n  }\n": typeof types.TicketAttachmentDocumentDocument,
    "\n  query TicketAttachmentTypes {\n    ticketAttachmentType(ticketGeneralType: FILE, first: 50) { edges { node { id ticketAttachmentType validityTo } } }\n  }\n": typeof types.TicketAttachmentTypesDocument,
    "\n  mutation CreateTicketAttachment($input: CreateTicketAttachmentMutationInput!) {\n    createTicketAttachment(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketAttachmentDocument,
    "\n  mutation DeleteTicketAttachment($input: DeleteTicketAttachmentMutationInput!) {\n    deleteTicketAttachment(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketAttachmentDocument,
    "\n  mutation DeleteTicket($input: DeleteTicketMutationInput!) {\n    deleteTicket(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketDocument,
    "\n  query StaffUsers($first: Int, $offset: Int) {\n    users(first: $first, offset: $offset, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { otherNames lastName } } }\n    }\n  }\n": typeof types.StaffUsersDocument,
    "\n  query GroupList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $hasChild: Boolean\n    $isIdProblem: Boolean\n  ) {\n    group(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      hasChild: $hasChild\n      isIdProblem: $isIdProblem\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupListDocument,
    "\n  query GroupDetail($id: ID!) {\n    group(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          dateCreated\n          dateUpdated\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupDetailDocument,
    "\n  mutation CreateGroup($input: CreateGroupMutationInput!) {\n    createGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateGroupDocument,
    "\n  mutation UpdateGroup($input: UpdateGroupMutationInput!) {\n    updateGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateGroupDocument,
    "\n  mutation DeleteGroup($input: DeleteGroupMutationInput!) {\n    deleteGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteGroupDocument,
    "\n  mutation AddIndividualToGroup($input: CreateGroupIndividualMutationInput!) {\n    addIndividualToGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.AddIndividualToGroupDocument,
    "\n  mutation EditIndividualInGroup($input: UpdateGroupIndividualMutationInput!) {\n    editIndividualInGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.EditIndividualInGroupDocument,
    "\n  mutation RemoveIndividualFromGroup($input: DeleteGroupIndividualMutationInput!) {\n    removeIndividualFromGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.RemoveIndividualFromGroupDocument,
    "\n  query HomeSummary {\n    dashboardSummary {\n      individualsCount\n      householdsCount\n      openTicketsCount\n      pendingPayrollsCount\n      monthlyPayments {\n        month\n        count\n        amount\n      }\n    }\n  }\n": typeof types.HomeSummaryDocument,
    "\n  query RecentActivity($first: Int) {\n    mutationLogs(first: $first, orderBy: [\"-requestDateTime\"]) {\n      edges {\n        node {\n          id\n          clientMutationLabel\n          requestDateTime\n          status\n          user {\n            username\n          }\n        }\n      }\n    }\n  }\n": typeof types.RecentActivityDocument,
    "\n  query Workflows($group: String) { workflow(group: $group) { name group } }\n": typeof types.WorkflowsDocument,
    "\n  query IndividualUploadHistory($first: Int, $offset: Int) {\n    individualDataUploadHistory(first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }\n    }\n  }\n": typeof types.IndividualUploadHistoryDocument,
    "\n  query BeneficiaryUploadHistory($plan: ID, $first: Int, $offset: Int) {\n    beneficiaryDataUploadHistory(benefitPlan_Id: $plan, first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } benefitPlan { id code name } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }\n    }\n  }\n": typeof types.BeneficiaryUploadHistoryDocument,
    "\n  query IndividualList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $isIdProblem: Boolean\n    $isChild: Boolean\n    $isDeleted: Boolean = false\n  ) {\n    individual(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isIdProblem: $isIdProblem\n      isChild: $isChild\n      isDeleted: $isDeleted\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          distrito\n          location {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualListDocument,
    "\n  query IndividualDetail($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          contactoTelefonico\n          dateCreated\n          dateUpdated\n          version\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n              parent {\n                id\n                uuid\n                name\n                type\n              }\n            }\n          }\n          groupindividuals {\n            edges {\n              node {\n                id\n                role\n                recipientType\n                group {\n                  id\n                  uuid\n                  code\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualDetailDocument,
    "\n  query IndividualByMutation($clientMutationId: String!) {\n    individual(clientMutationId: $clientMutationId, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n        }\n      }\n    }\n  }\n": typeof types.IndividualByMutationDocument,
    "\n  query IndividualHistory($id: ID!, $first: Int) {\n    individualHistory(id: $id, first: $first, orderBy: [\"-version\"]) {\n      edges {\n        node {\n          historyId\n          version\n          dateUpdated\n          firstName\n          lastName\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualHistoryDocument,
    "\n  query GroupMembers($groupId: ID!) {\n    groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          role\n          recipientType\n          jsonExt\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupMembersDocument,
    "\n  mutation CreateIndividual($input: CreateIndividualMutationInput!) {\n    createIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": typeof types.CreateIndividualDocument,
    "\n  mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {\n    updateIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": typeof types.UpdateIndividualDocument,
    "\n  mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {\n    deleteIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": typeof types.DeleteIndividualDocument,
    "\n  query DuplicateCandidates($lastName: String, $dob: Date) {\n    individual(lastName_Iexact: $lastName, dob: $dob, first: 3, isDeleted: false) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          location {\n            name\n          }\n        }\n      }\n    }\n  }\n": typeof types.DuplicateCandidatesDocument,
    "\n  mutation UndoDeleteIndividual($input: UndoDeleteIndividualMutationInput!) { undoDeleteIndividual(input: $input) { clientMutationId internalId } }\n": typeof types.UndoDeleteIndividualDocument,
    "\n  query UploadPlans {\n    benefitPlan(first: 100, isDeleted: false, orderBy: [\"name\"]) { edges { node { id code name } } }\n  }\n": typeof types.UploadPlansDocument,
    "\n  query UploadPayrolls {\n    payroll(first: 100, isDeleted: false, orderBy: [\"-dateCreated\"]) { edges { node { id uuid name status } } }\n  }\n": typeof types.UploadPayrollsDocument,
    "\n  query PayrollList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $statusIn: [PayrollStatus]\n    $cycle: ID\n    $plan: ID\n    $method: String\n  ) {\n    payroll(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      name_Icontains: $search\n      status_In: $statusIn\n      paymentCycle_Id: $cycle\n      paymentPlan_Id: $plan\n      paymentMethod: $method\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          name\n          status\n          paymentMethod\n          paymentDate\n          dateCreated\n          benefitPlanNameCode\n          paymentCycle { id code }\n          paymentPlan { id name }\n          bistpSummary { total reconciled rejected pending skippedNib sendFailed }\n        }\n      }\n    }\n  }\n": typeof types.PayrollListDocument,
    "\n  query PayrollCounts {\n    pending: payroll(status_In: [PENDING_APPROVAL], isDeleted: false, first: 1) { totalCount }\n    approved: payroll(status_In: [APPROVE_FOR_PAYMENT], isDeleted: false, first: 1) { totalCount }\n    reconciled: payroll(status_In: [RECONCILED], isDeleted: false, first: 1) { totalCount }\n    rejected: payroll(status_In: [REJECTED], isDeleted: false, first: 1) { totalCount }\n  }\n": typeof types.PayrollCountsDocument,
    "\n  query PayrollFilterOptions {\n    paymentCycle(first: 100, orderBy: [\"-startDate\"], isDeleted: false) {\n      edges { node { id uuid code startDate endDate } }\n    }\n  }\n": typeof types.PayrollFilterOptionsDocument,
    "\n  query PayrollDetail($id: ID!) {\n    payroll(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          name\n          status\n          paymentMethod\n          paymentDate\n          dateCreated\n          dateUpdated\n          dateValidFrom\n          dateValidTo\n          benefitPlanNameCode\n          userCreated { username }\n          paymentCycle { id code startDate endDate }\n          paymentPlan { id name code }\n          paymentPoint { id name location { id name } }\n          bistpSummary { total reconciled rejected pending skippedNib sendFailed }\n        }\n      }\n    }\n  }\n": typeof types.PayrollDetailDocument,
    "\n  query PayrollSummary($payrollId: String!) {\n    benefitsSummary(payrollId: $payrollId) { totalAmountDue totalAmountReceived }\n  }\n": typeof types.PayrollSummaryDocument,
    "\n  query PayrollBenefits($payroll: UUID!, $first: Int, $offset: Int, $statusIn: [BenefitConsumptionStatus], $lastName: String) {\n    benefitConsumptionByPayroll(payrollUuid: $payroll, first: $first, offset: $offset, status_In: $statusIn, individual_LastName_Icontains: $lastName, isDeleted: false) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          amount\n          status\n          receipt\n          paymentDate\n          jsonExt\n          nia\n          beneficiaryStatus\n          individual { id uuid firstName lastName dob vulgo distrito numDocId nib jsonExt }\n        }\n      }\n    }\n  }\n": typeof types.PayrollBenefitsDocument,
    "\n  mutation RejectPayroll($input: RejectPayrollMutationInput!) {\n    rejectPayroll(input: $input) { clientMutationId internalId }\n  }\n": typeof types.RejectPayrollDocument,
    "\n  mutation ClosePayroll($input: ClosePayrollMutationInput!) {\n    closePayroll(input: $input) { clientMutationId internalId }\n  }\n": typeof types.ClosePayrollDocument,
    "\n  query PaymentCycleList($first: Int, $offset: Int, $search: String, $status: PaymentCycleStatus) {\n    paymentCycle(first: $first, offset: $offset, code_Icontains: $search, status: $status, isDeleted: false, orderBy: [\"-startDate\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          startDate\n          endDate\n          status\n          dateCreated\n        }\n      }\n    }\n  }\n": typeof types.PaymentCycleListDocument,
    "\n  query PayrollFormOptions($benefitPlanId: String) {\n    paymentPlan(benefitPlanId: $benefitPlanId, isDeleted: false, first: 50) {\n      edges { node { id code name benefitPlanId periodicity } }\n    }\n    paymentPoint(isDeleted: false, first: 100) {\n      edges { node { id name location { id name } } }\n    }\n    paymentCycle(first: 50, orderBy: [\"-startDate\"], isDeleted: false) {\n      edges { node { id code startDate endDate status } }\n    }\n  }\n": typeof types.PayrollFormOptionsDocument,
    "\n  mutation CreatePayroll($input: CreatePayrollMutationInput!) {\n    createPayroll(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreatePayrollDocument,
    "\n  mutation UpdatePayrollPaymentDate($input: UpdatePayrollPaymentDateMutationInput!) {\n    updatePayrollPaymentDate(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdatePayrollPaymentDateDocument,
    "\n  mutation MakePaymentForPayroll($input: MakePaymentForPayrollMutationInput!) {\n    makePaymentForPayroll(input: $input) { clientMutationId internalId }\n  }\n": typeof types.MakePaymentForPayrollDocument,
    "\n  query ReconciliationUploads($payroll: ID, $first: Int, $offset: Int) {\n    csvReconciliationUpload(payroll_Id: $payroll, first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid fileName status error jsonExt dateCreated userCreated { username } } }\n    }\n  }\n": typeof types.ReconciliationUploadsDocument,
    "\n  mutation CreatePaymentCycle($input: CreatePaymentCycleMutationInput!) { createPaymentCycle(input: $input) { clientMutationId internalId } }\n": typeof types.CreatePaymentCycleDocument,
    "\n  mutation UpdatePaymentCycle($input: UpdatePaymentCycleMutationInput!) { updatePaymentCycle(input: $input) { clientMutationId internalId } }\n": typeof types.UpdatePaymentCycleDocument,
    "\n  mutation DeletePayroll($input: DeletePayrollMutationInput!) { deletePayroll(input: $input) { clientMutationId internalId } }\n": typeof types.DeletePayrollDocument,
    "\n  query PepLookups {\n    modulosPep(ativo: true, orderBy: [\"ordem\"]) {\n      edges { node { id uuid codigo nome ordem } }\n    }\n    tiposEncaminhamento(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n  }\n": typeof types.PepLookupsDocument,
    "\n  query SessaoList($first: Int, $offset: Int, $codigo: String, $distritoId: ID, $moduloId: ID, $status: SessaoPEPStatus) {\n    sessoesPep(first: $first, offset: $offset, codigoSessao_Icontains: $codigo, distritoId: $distritoId, moduloId: $moduloId, status: $status, orderBy: [\"-dataSessao\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          codigoSessao\n          dataSessao\n          horaSessao\n          zona\n          numeroFamilias\n          temSupervisao\n          status\n          distrito { id name }\n          modulo { id codigo nome }\n          grupoFamilia { id codigo nome }\n          tecnicosFormadores { id username }\n          presencas(first: 1) { totalCount }\n          execucao { id }\n          supervisoes(first: 1) { totalCount }\n        }\n      }\n    }\n  }\n": typeof types.SessaoListDocument,
    "\n  query SessaoDetail($id: ID!) {\n    sessaoPep(id: $id) {\n      id\n      uuid\n      codigoSessao\n      dataPlanejamento\n      dataSessao\n      horaSessao\n      diaSemana\n      zona\n      numeroFamilias\n      tempoDeslocamento\n      temSupervisao\n      status\n      feedbackDocumentacao\n      observacoes\n      mesModuloAnterior\n      distrito { id uuid name }\n      modulo { id codigo nome }\n      grupoFamilia { id codigo nome numeroFamilias localidade { id name } }\n      coordenadorDistrital { id username }\n      tecnicoSocial { id username }\n      tecnicosFormadores { id username }\n      presencas(first: 100) {\n        totalCount\n        edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { id nome } } }\n      }\n      execucao { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia }\n      supervisoes(first: 20) {\n        edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos } }\n      }\n    }\n  }\n": typeof types.SessaoDetailDocument,
    "\n  query GrupoFamiliarList($first: Int, $offset: Int, $search: String, $distritoId: String, $ativo: Boolean) {\n    gruposFamiliares(first: $first, offset: $offset, nome_Icontains: $search, distritoId: $distritoId, ativo: $ativo, orderBy: [\"codigo\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          codigo\n          nome\n          numeroFamilias\n          ativo\n          distrito { id name }\n          localidade { id name }\n          sessaopepSet(first: 1) { totalCount }\n        }\n      }\n    }\n  }\n": typeof types.GrupoFamiliarListDocument,
    "\n  query EncaminhamentoList($first: Int, $offset: Int, $search: String, $status: EncaminhamentoSessaoStatus) {\n    encaminhamentosSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, status: $status, orderBy: [\"-dataEncaminhamento\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          codigoEncaminhamento\n          nomeFamilia\n          familiaId\n          descricao\n          status\n          dataEncaminhamento\n          dataConclusao\n          tipoEncaminhamento { id nome }\n          tecnicoResponsavel { id username }\n          observacoes\n          sessao { id codigoSessao }\n        }\n      }\n    }\n  }\n": typeof types.EncaminhamentoListDocument,
    "\n  query RelatoriosDistritais($first: Int, $offset: Int, $ano: Int) {\n    relatoriosDistritais(first: $first, offset: $offset, ano: $ano, orderBy: [\"-periodoInicio\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          periodo\n          ano\n          periodoInicio\n          periodoFim\n          numeroSessoesConduzidas\n          numeroSessoesEsperadas\n          numeroFamiliasPresentes\n          numeroFamiliasEsperadas\n          percentualSessoes\n          percentualFamilias\n          numeroLocalidadesAtendidas\n          numeroFamiliasAtendidas\n          numeroTecnicosFormadores\n          numeroFamiliasMigraram\n          numeroSessoesPerdidas\n          observacoes\n          dadosTecnicos\n          dadosEncaminhamentos\n          distrito { id uuid name }\n          coordenadorDistrital { id username }\n          tecnicoAdministrativo { id username }\n        }\n      }\n    }\n  }\n": typeof types.RelatoriosDistritaisDocument,
    "\n  query Roteiros($first: Int, $offset: Int) {\n    roteirosReuniaoBimestral(first: $first, offset: $offset, orderBy: [\"-dataReuniao\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          dataReuniao\n          horario\n          principaisDesafios\n          oportunidadesMelhoria\n          apreciacaoRelatorios\n          planoAcao\n          proximaReuniao\n          dataProximaReuniao\n          participantes\n          participantesManuais\n          resumoDaAgenda\n          coordenadorNacional { id username }\n        }\n      }\n    }\n  }\n": typeof types.RoteirosDocument,
    "\n  query RelatoriosSupervisao($first: Int, $offset: Int, $ano: Int) {\n    relatoriosSupervisaoBimestral(first: $first, offset: $offset, ano: $ano, orderBy: [\"-ano\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          periodo\n          ano\n          numeroSessoes\n          numeroTecnicosFormadores\n          observacoes\n          supervisores\n          avaliacoesTecnicos\n          sessoesPep\n          modulosDificuldade\n          distrito { id uuid name }\n        }\n      }\n    }\n  }\n": typeof types.RelatoriosSupervisaoDocument,
    "\n  query PepUsers($first: Int, $offset: Int) {\n    users(first: $first, offset: $offset, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { otherNames lastName } } }\n    }\n  }\n": typeof types.PepUsersDocument,
    "\n  mutation CreateSessaoPep($input: CreateSessaoPEPMutationInput!) {\n    createSessaoPep(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateSessaoPepDocument,
    "\n  mutation CreatePresencaSessao($input: CreatePresencaSessaoMutationInput!) {\n    createPresencaSessao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreatePresencaSessaoDocument,
    "\n  mutation RegistrarPresencasBatch($input: RegistrarPresencasBatchMutationInput!) {\n    registrarPresencasBatch(input: $input) { clientMutationId internalId }\n  }\n": typeof types.RegistrarPresencasBatchDocument,
    "\n  mutation CreateExecucaoSessao($input: CreateExecucaoSessaoMutationInput!) {\n    createExecucaoSessao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateExecucaoSessaoDocument,
    "\n  mutation CreateSupervisaoSessao($input: CreateSupervisaoSessaoMutationInput!) {\n    createSupervisaoSessao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateSupervisaoSessaoDocument,
    "\n  mutation CreateEncaminhamento($input: CreateEncaminhamentoMutationInput!) {\n    createEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateEncaminhamentoDocument,
    "\n  mutation UpdateEncaminhamento($input: UpdateEncaminhamentoMutationInput!) {\n    updateEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateEncaminhamentoDocument,
    "\n  mutation CreateRelatorioDistrital($input: CreateRelatorioDistritalMutationInput!) {\n    createRelatorioDistrital(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateRelatorioDistritalDocument,
    "\n  mutation UpdateRelatorioDistrital($input: UpdateRelatorioDistritalMutationInput!) {\n    updateRelatorioDistrital(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateRelatorioDistritalDocument,
    "\n  mutation CreateRelatorioSupervisao($input: CreateRelatorioSupervisaoMutationInput!) {\n    createRelatorioSupervisao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateRelatorioSupervisaoDocument,
    "\n  mutation UpdateRelatorioSupervisao($input: UpdateRelatorioSupervisaoMutationInput!) {\n    updateRelatorioSupervisao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateRelatorioSupervisaoDocument,
    "\n  mutation CreateRoteiroReuniao($input: CreateRoteiroReuniaoMutationInput!) {\n    createRoteiroReuniao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateRoteiroReuniaoDocument,
    "\n  mutation UpdateRoteiroReuniao($input: UpdateRoteiroReuniaoMutationInput!) {\n    updateRoteiroReuniao(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateRoteiroReuniaoDocument,
    "\n  mutation CreateGrupoFamiliar($input: CreateGrupoFamiliarMutationInput!) { createGrupoFamiliar(input: $input) { clientMutationId internalId } }\n": typeof types.CreateGrupoFamiliarDocument,
    "\n  mutation UpdateGrupoFamiliar($input: UpdateGrupoFamiliarMutationInput!) { updateGrupoFamiliar(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateGrupoFamiliarDocument,
    "\n  mutation DeleteGrupoFamiliar($input: DeleteGrupoFamiliarMutationInput!) { deleteGrupoFamiliar(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteGrupoFamiliarDocument,
    "\n  mutation UpdateSessaoPep($input: UpdateSessaoPEPMutationInput!) { updateSessaoPep(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateSessaoPepDocument,
    "\n  mutation DeleteSessaoPep($input: DeleteSessaoPEPMutationInput!) { deleteSessaoPep(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteSessaoPepDocument,
    "\n  query PresencasList($first: Int, $offset: Int, $search: String, $estado: PresencaSessaoEstado) {\n    presencasSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, estado: $estado) {\n      totalCount\n      edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { nome } sessao { id codigoSessao dataSessao distrito { name } } } }\n    }\n  }\n": typeof types.PresencasListDocument,
    "\n  query ExecucoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {\n    execucoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: [\"-dataExecucao\"]) {\n      totalCount\n      edges { node { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia sessao { id codigoSessao distrito { name } } } }\n    }\n  }\n": typeof types.ExecucoesListDocument,
    "\n  query SupervisoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {\n    supervisoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: [\"-dataSupervisao\"]) {\n      totalCount\n      edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos sessao { id codigoSessao distrito { name } } } }\n    }\n  }\n": typeof types.SupervisoesListDocument,
    "\n  query PepFamilyHead($id: ID) {\n    individual(id: $id, first: 1) { edges { node { uuid firstName lastName } } }\n  }\n": typeof types.PepFamilyHeadDocument,
    "\n  query PepFamilyGroupHead($id: ID) {\n    group(id: $id, first: 1) { edges { node { uuid code head { firstName lastName } } } }\n  }\n": typeof types.PepFamilyGroupHeadDocument,
    "\n  query GrupoFamiliarDetail($codigo: String, $sFirst: Int, $sOffset: Int) {\n    gruposFamiliares(codigo: $codigo, first: 1) {\n      edges { node {\n        id uuid codigo nome numeroFamilias ativo\n        distrito { id uuid name } localidade { id name }\n        sessaopepSet(first: $sFirst, offset: $sOffset) { totalCount edges { node { id uuid codigoSessao dataSessao status } } }\n      } }\n    }\n  }\n": typeof types.GrupoFamiliarDetailDocument,
    "\n  query GrupoFamiliarMembros($codigo: String, $ativos: Boolean, $search: String, $first: Int = 100, $offset: Int = 0) {\n    gruposFamiliares(codigo: $codigo, first: 1) {\n      edges { node { id membros(first: $first, offset: $offset, ativos: $ativos, search: $search) {\n        totalCount\n        edges { node { id uuid dataEntrada dataSaida observacoes agregado { id uuid code head { id uuid firstName lastName } location { name } } } }\n      } } }\n    }\n  }\n": typeof types.GrupoFamiliarMembrosDocument,
    "\n  query GruposDoAgregado($agregadoId: String) {\n    gruposFamiliares(agregadoId: $agregadoId, first: 5) { edges { node { id codigo nome } } }\n  }\n": typeof types.GruposDoAgregadoDocument,
    "\n  mutation AdicionarFamiliasGrupo($input: AdicionarFamiliasGrupoMutationInput!) {\n    adicionarFamiliasGrupo(input: $input) { clientMutationId internalId }\n  }\n": typeof types.AdicionarFamiliasGrupoDocument,
    "\n  mutation RemoverFamiliaGrupo($input: RemoverFamiliaGrupoMutationInput!) {\n    removerFamiliaGrupo(input: $input) { clientMutationId internalId }\n  }\n": typeof types.RemoverFamiliaGrupoDocument,
    "\n  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {\n    changePassword(input: $input) {\n      clientMutationId\n    }\n  }\n": typeof types.ChangeMyPasswordDocument,
    "\n  query RegistryIndicators($loc: String, $level: Int) {\n    individuals: individual(first: 1, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    women: individual(first: 1, sex: \"F\", parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    children: individual(first: 1, isChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    idProblems: individual(first: 1, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groups: group(first: 1, isDeleted: false, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groupsWithChild: group(first: 1, isDeleted: false, hasChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groupIdProblems: group(first: 1, isDeleted: false, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n  }\n": typeof types.RegistryIndicatorsDocument,
    "\n  query InvoiceCounts {\n    draft: invoice(status: A_0, isDeleted: false, first: 1) { totalCount }\n    validated: invoice(status: A_1, isDeleted: false, first: 1) { totalCount }\n    paid: invoice(status: A_2, isDeleted: false, first: 1) { totalCount }\n    unpaid: invoice(status: A_6, isDeleted: false, first: 1) { totalCount }\n    reconciled: invoice(status: A_7, isDeleted: false, first: 1) { totalCount }\n    cancelled: invoice(status: A_3, isDeleted: false, first: 1) { totalCount }\n  }\n": typeof types.InvoiceCountsDocument,
    "\n  query RoleList($first: Int, $offset: Int, $str: String, $isBlocked: Boolean, $isSystem: Boolean) {\n    role(first: $first, offset: $offset, str: $str, isBlocked: $isBlocked, isSystem: $isSystem, orderBy: [\"name\"]) {\n      totalCount\n      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom rights(first: 1) { totalCount } } }\n    }\n  }\n": typeof types.RoleListDocument,
    "\n  query RoleDetail($uuid: String!) {\n    role(uuid: $uuid, first: 1) {\n      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom } }\n    }\n  }\n": typeof types.RoleDetailDocument,
    "\n  query ModulesPermissions { modulesPermissions { modulePermsList { moduleName permissions { permsName permsValue } } } }\n": typeof types.ModulesPermissionsDocument,
    "\n  mutation CreateRole($input: CreateRoleMutationInput!) { createRole(input: $input) { clientMutationId internalId } }\n": typeof types.CreateRoleDocument,
    "\n  mutation UpdateRole($input: UpdateRoleMutationInput!) { updateRole(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateRoleDocument,
    "\n  mutation DuplicateRole($input: DuplicateRoleMutationInput!) { duplicateRole(input: $input) { clientMutationId internalId } }\n": typeof types.DuplicateRoleDocument,
    "\n  mutation DeleteRole($input: DeleteRoleMutationInput!) { deleteRole(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteRoleDocument,
    "\n  query RoleRights($uuid: String!, $first: Int, $offset: Int) {\n    roleRight(role_Uuid: $uuid, first: $first, offset: $offset) { totalCount edges { node { rightId } } }\n  }\n": typeof types.RoleRightsDocument,
    "\n  query UserList($first: Int, $offset: Int, $str: String, $roleId: Int, $districtId: Int, $showDeleted: Boolean) {\n    users(first: $first, offset: $offset, str: $str, roleId: $roleId, districtId: $districtId, showDeleted: $showDeleted, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }\n    }\n  }\n": typeof types.UserListDocument,
    "\n  query UserDetail($id: ID!) {\n    users(id: $id, first: 1) {\n      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }\n    }\n  }\n": typeof types.UserDetailDocument,
    "\n  mutation CreateUser($input: CreateUserMutationInput!) { createUser(input: $input) { clientMutationId internalId } }\n": typeof types.CreateUserDocument,
    "\n  mutation UpdateUser($input: UpdateUserMutationInput!) { updateUser(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateUserDocument,
    "\n  mutation DeleteUser($input: DeleteUserMutationInput!) { deleteUser(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteUserDocument,
    "\n  query SchoolLookups($first: Int, $offset: Int) {\n    escolas(ativo: true, orderBy: [\"nome\"], first: $first, offset: $offset) {\n      totalCount\n      edges { node { id uuid nome codigo distrito { id name } } }\n    }\n  }\n": typeof types.SchoolLookupsDocument,
    "\n  query ModulosEducacionais($first: Int, $offset: Int, $search: String, $escolaId: String, $distritoId: String, $faixa: ModuloEducacionalFaixaDeFaltas, $nia: String) {\n    modulosEducacionais(first: $first, offset: $offset, search: $search, escolaId: $escolaId, distritoId: $distritoId, faixaDeFaltas: $faixa, nia: $nia, orderBy: [\"nome\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          nome\n          idade\n          sexo\n          anoRegisto\n          nomeEncarregado\n          faixaDeFaltas\n          disciplinas { numeroDeFaltas }\n          aproveitamentoPrimeiroTrimestre\n          dadosEscolaresCorrectos\n          escolaridadeActual\n          escola { id nome distrito { id name } }\n          escolaActual { id nome distrito { id name } }\n          classe { id nome }\n          classeQueFrequenta { id nome }\n          aluno { id nia individual { id uuid } distrito { id name } }\n        }\n      }\n    }\n  }\n": typeof types.ModulosEducacionaisDocument,
    "\n  query SchoolFormLookups {\n    classes(ativo: true, orderBy: [\"ordem\"], first: 50) {\n      edges { node { id codigo nome nivel ordem disciplinasAssociadas(first: 50) { edges { node { id quantidadeFaltasAceitaveis limiteFaltas disciplina { id nome nivel quantidadeFaltasAceitaveis } } } } } }\n    }\n    disciplinas(ativo: true, orderBy: [\"nome\"], first: 100) { edges { node { id nome nivel quantidadeFaltasAceitaveis } } }\n  }\n": typeof types.SchoolFormLookupsDocument,
    "\n  query AlunoList($first: Int, $offset: Int, $search: String, $sexo: AlunoSexo, $distritoId: ID, $escolaId: ID, $escolaridadeActual: AlunoEscolaridadeActual, $ativo: Boolean, $nia: String) {\n    alunos(first: $first, nia: $nia, offset: $offset, search: $search, sexo: $sexo, distritoId: $distritoId, escolaId: $escolaId, escolaridadeActual: $escolaridadeActual, ativo: $ativo, orderBy: [\"individual__last_name\"]) {\n      totalCount\n      edges { node {\n        id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia\n        escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo\n        distrito { id uuid name } localidade { id name }\n        escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n        individual { id uuid }\n      } }\n    }\n  }\n": typeof types.AlunoListDocument,
    "\n  query AlunoDetail($id: ID!) {\n    aluno(id: $id) {\n      id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia\n      escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo\n      distrito { id uuid name } localidade { id name }\n      escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n      individual { id uuid }\n    }\n  }\n": typeof types.AlunoDetailDocument,
    "\n  query ModuloEducacionalDetail($id: ID!) {\n    moduloEducacional(id: $id) {\n      id uuid nome idade sexo anoRegisto nomeEncarregado idMembroCrianca idDaCrianca dataNascimento escolaridadeActual\n      dadosEscolaresCorrectos informacoesLocalizacao observacoes\n      aluno { id firstName lastName distrito { id name } }\n      escola { id nome distrito { id name } } escolaActual { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n      disciplinas { disciplina { id nome nivel } tipo numeroDeFaltas trimestre }\n    }\n  }\n": typeof types.ModuloEducacionalDetailDocument,
    "\n  mutation CreateAluno($input: CreateAlunoMutationInput!) { createAluno(input: $input) { clientMutationId internalId } }\n": typeof types.CreateAlunoDocument,
    "\n  mutation UpdateAluno($input: UpdateAlunoMutationInput!) { updateAluno(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateAlunoDocument,
    "\n  mutation DeleteAluno($input: DeleteAlunoMutationInput!) { deleteAluno(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteAlunoDocument,
    "\n  mutation CreateModuloEducacional($input: CreateModuloEducacionalMutationInput!) { createModuloEducacional(input: $input) { clientMutationId internalId } }\n": typeof types.CreateModuloEducacionalDocument,
    "\n  mutation UpdateModuloEducacional($input: UpdateModuloEducacionalMutationInput!) { updateModuloEducacional(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateModuloEducacionalDocument,
    "\n  mutation DeleteModuloEducacional($input: DeleteModuloEducacionalMutationInput!) { deleteModuloEducacional(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteModuloEducacionalDocument,
    "\n  mutation ChangeIndividualGroup($input: ChangeIndividualGroupMutationInput!) {\n    changeIndividualGroup(input: $input) { clientMutationId internalId }\n  }\n": typeof types.ChangeIndividualGroupDocument,
    "\n  query IndividualHousehold($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges { node { groupindividuals { edges { node { role group { code jsonExt location { uuid name type parent { uuid name type } } head { firstName lastName } } } } } } }\n    }\n  }\n": typeof types.IndividualHouseholdDocument,
    "\n  query ReferralTypesCatalog {\n    tiposEncaminhamento(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": typeof types.ReferralTypesCatalogDocument,
    "\n  mutation CreateTipoEncaminhamentoCat($input: CreateTipoEncaminhamentoMutationInput!) {\n    createTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTipoEncaminhamentoCatDocument,
    "\n  mutation UpdateTipoEncaminhamentoCat($input: UpdateTipoEncaminhamentoMutationInput!) {\n    updateTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTipoEncaminhamentoCatDocument,
    "\n  mutation DeleteTipoEncaminhamentoCat($input: DeleteTipoEncaminhamentoMutationInput!) {\n    deleteTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTipoEncaminhamentoCatDocument,
    "\n  query TicketFlagsCatalog {\n    ticketFlags(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": typeof types.TicketFlagsCatalogDocument,
    "\n  mutation CreateTicketFlagCat($input: CreateTicketFlagMutationInput!) {\n    createTicketFlag(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketFlagCatDocument,
    "\n  mutation UpdateTicketFlagCat($input: UpdateTicketFlagMutationInput!) {\n    updateTicketFlag(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketFlagCatDocument,
    "\n  mutation DeleteTicketFlagCat($input: DeleteTicketFlagMutationInput!) {\n    deleteTicketFlag(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketFlagCatDocument,
    "\n  query TicketCategoriesCatalog {\n    ticketCategories(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao parent { id } } }\n    }\n  }\n": typeof types.TicketCategoriesCatalogDocument,
    "\n  mutation CreateTicketCategoryCat($input: CreateTicketCategoryMutationInput!) {\n    createTicketCategory(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketCategoryCatDocument,
    "\n  mutation UpdateTicketCategoryCat($input: UpdateTicketCategoryMutationInput!) {\n    updateTicketCategory(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketCategoryCatDocument,
    "\n  mutation DeleteTicketCategoryCat($input: DeleteTicketCategoryMutationInput!) {\n    deleteTicketCategory(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketCategoryCatDocument,
    "\n  query TicketChannelsCatalog {\n    ticketChannels(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": typeof types.TicketChannelsCatalogDocument,
    "\n  mutation CreateTicketChannelCat($input: CreateTicketChannelMutationInput!) {\n    createTicketChannel(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketChannelCatDocument,
    "\n  mutation UpdateTicketChannelCat($input: UpdateTicketChannelMutationInput!) {\n    updateTicketChannel(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketChannelCatDocument,
    "\n  mutation DeleteTicketChannelCat($input: DeleteTicketChannelMutationInput!) {\n    deleteTicketChannel(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketChannelCatDocument,
    "\n  query TicketPrioritiesCatalog {\n    ticketPriorities(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo ordem } }\n    }\n  }\n": typeof types.TicketPrioritiesCatalogDocument,
    "\n  mutation CreateTicketPriorityCat($input: CreateTicketPriorityMutationInput!) {\n    createTicketPriority(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketPriorityCatDocument,
    "\n  mutation UpdateTicketPriorityCat($input: UpdateTicketPriorityMutationInput!) {\n    updateTicketPriority(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketPriorityCatDocument,
    "\n  mutation DeleteTicketPriorityCat($input: DeleteTicketPriorityMutationInput!) {\n    deleteTicketPriority(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketPriorityCatDocument,
    "\n  query PepModulesCatalog {\n    modulosPep(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao ordem duracaoSemanas } }\n    }\n  }\n": typeof types.PepModulesCatalogDocument,
    "\n  mutation CreateModuloPepCat($input: CreateModuloPEPMutationInput!) {\n    createModuloPep(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateModuloPepCatDocument,
    "\n  mutation UpdateModuloPepCat($input: UpdateModuloPEPMutationInput!) {\n    updateModuloPep(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateModuloPepCatDocument,
    "\n  mutation DeleteModuloPepCat($input: DeleteModuloPEPMutationInput!) {\n    deleteModuloPep(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteModuloPepCatDocument,
    "\n  query TicketInvolvedPartiesCatalog {\n    ticketInvolvedParties(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": typeof types.TicketInvolvedPartiesCatalogDocument,
    "\n  mutation CreateTicketInvolvedPartyCat($input: CreateTicketInvolvedPartyMutationInput!) {\n    createTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketInvolvedPartyCatDocument,
    "\n  mutation UpdateTicketInvolvedPartyCat($input: UpdateTicketInvolvedPartyMutationInput!) {\n    updateTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketInvolvedPartyCatDocument,
    "\n  mutation DeleteTicketInvolvedPartyCat($input: DeleteTicketInvolvedPartyMutationInput!) {\n    deleteTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketInvolvedPartyCatDocument,
    "\n  query TicketAttachmentTypesCatalog {\n    ticketAttachmentType(first: 100) { edges { node { id ticketAttachmentType ticketGeneralType isAutogenerated validityTo } } }\n  }\n": typeof types.TicketAttachmentTypesCatalogDocument,
    "\n  mutation CreateTicketAttachmentTypeCat($input: CreateTicketAttachmentTypeMutationInput!) {\n    createTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateTicketAttachmentTypeCatDocument,
    "\n  mutation UpdateTicketAttachmentTypeCat($input: UpdateTicketAttachmentTypeMutationInput!) {\n    updateTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateTicketAttachmentTypeCatDocument,
    "\n  mutation DeleteTicketAttachmentTypeCat($input: DeleteTicketAttachmentTypeMutationInput!) {\n    deleteTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteTicketAttachmentTypeCatDocument,
    "\n  query SettingsContracts {\n    contract(first: 100, orderBy: [\"-dateCreated\"], isDeleted: false) {\n      edges { node { id code state amountDue amountNotified paymentReference dateValidFrom dateValidTo datePaymentDue amendment policyHolder { id code tradeName } } }\n    }\n  }\n": typeof types.SettingsContractsDocument,
    "\n  query PolicyHolders {\n    policyHolder(first: 100, isDeleted: false, orderBy: [\"code\"]) { edges { node { id code tradeName } } }\n  }\n": typeof types.PolicyHoldersDocument,
    "\n  mutation CreateContractSet($input: CreateContractMutationInput!) { createContract(input: $input) { clientMutationId internalId } }\n": typeof types.CreateContractSetDocument,
    "\n  mutation UpdateContractSet($input: UpdateContractMutationInput!) { updateContract(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateContractSetDocument,
    "\n  mutation DeleteContractSet($input: DeleteContractMutationInput!) { deleteContract(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteContractSetDocument,
    "\n  mutation SubmitContractSet($input: SubmitContractMutationInput!) { submitContract(input: $input) { clientMutationId internalId } }\n": typeof types.SubmitContractSetDocument,
    "\n  mutation ApproveContractSet($input: ApproveContractMutationInput!) { approveContract(input: $input) { clientMutationId internalId } }\n": typeof types.ApproveContractSetDocument,
    "\n  mutation CounterContractSet($input: CounterContractMutationInput!) { counterContract(input: $input) { clientMutationId internalId } }\n": typeof types.CounterContractSetDocument,
    "\n  query SettingsSubjects {\n    disciplinas(first: 100, orderBy: [\"nome\"]) {\n      edges { node { id uuid nome nivel ativo quantidadeFaltasAceitaveis } }\n    }\n  }\n": typeof types.SettingsSubjectsDocument,
    "\n  query SettingsGrades {\n    classes(first: 100, orderBy: [\"ordem\"]) {\n      edges {\n        node {\n          id uuid codigo nome nivel ordem ativo\n          disciplinasAssociadas(first: 100) { edges { node { id quantidadeFaltasAceitaveis disciplina { id nome } } } }\n        }\n      }\n    }\n  }\n": typeof types.SettingsGradesDocument,
    "\n  query SettingsCoordinations {\n    coordenacoesDistritais(first: 100) {\n      edges {\n        node {\n          id uuid ativo observacoes\n          distrito { id uuid name }\n          coordenador { id username }\n          tecnicoAdministrativo { id username }\n          tecnicosOperacionais { id tecnico { id username } }\n        }\n      }\n    }\n  }\n": typeof types.SettingsCoordinationsDocument,
    "\n  mutation CreateDisciplinaSet($input: CreateDisciplinaMutationInput!) {\n    createDisciplina(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateDisciplinaSetDocument,
    "\n  mutation CreateClasseSet($input: CreateClasseMutationInput!) {\n    createClasse(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateClasseSetDocument,
    "\n  mutation CreateCoordenacaoDistritalSet($input: CreateCoordenacaoDistritalMutationInput!) {\n    createCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n": typeof types.CreateCoordenacaoDistritalSetDocument,
    "\n  mutation UpdateDisciplinaSet($input: UpdateDisciplinaMutationInput!) {\n    updateDisciplina(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateDisciplinaSetDocument,
    "\n  mutation UpdateClasseSet($input: UpdateClasseMutationInput!) {\n    updateClasse(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateClasseSetDocument,
    "\n  mutation UpdateCoordenacaoDistritalSet($input: UpdateCoordenacaoDistritalMutationInput!) {\n    updateCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n": typeof types.UpdateCoordenacaoDistritalSetDocument,
    "\n  mutation DeleteDisciplinaSet($input: DeleteDisciplinaMutationInput!) {\n    deleteDisciplina(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteDisciplinaSetDocument,
    "\n  mutation DeleteClasseSet($input: DeleteClasseMutationInput!) {\n    deleteClasse(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteClasseSetDocument,
    "\n  mutation DeleteCoordenacaoDistritalSet($input: DeleteCoordenacaoDistritalMutationInput!) {\n    deleteCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n": typeof types.DeleteCoordenacaoDistritalSetDocument,
    "\n  query SettingsSchools($first: Int, $offset: Int) {\n    escolas(first: $first, offset: $offset, orderBy: [\"nome\"]) {\n      totalCount\n      edges { node { id uuid nome codigo nivel ativo distrito { id uuid name } localidade { id uuid name } } }\n    }\n  }\n": typeof types.SettingsSchoolsDocument,
    "\n  mutation CreateEscolaSet($input: CreateEscolaMutationInput!) { createEscola(input: $input) { clientMutationId internalId } }\n": typeof types.CreateEscolaSetDocument,
    "\n  mutation UpdateEscolaSet($input: UpdateEscolaMutationInput!) { updateEscola(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateEscolaSetDocument,
    "\n  mutation DeleteEscolaSet($input: DeleteEscolaMutationInput!) { deleteEscola(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteEscolaSetDocument,
    "\n  query EtlServices { etlServicesByServiceName { etlServices { nameOfService } } }\n": typeof types.EtlServicesDocument,
    "\n  mutation RunEtl($input: ETLServiceMutationInput!) { etlServiceMutation(input: $input) { clientMutationId internalId } }\n": typeof types.RunEtlDocument,
    "\n  query SettingsLocations($type: String, $parentUuid: String, $first: Int, $offset: Int) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"code\"], first: $first, offset: $offset) {\n      pageInfo { hasNextPage }\n      edges { node { id uuid code name type malePopulation femalePopulation otherPopulation families parent { id uuid code name } } }\n    }\n  }\n": typeof types.SettingsLocationsDocument,
    "\n  mutation CreateLocationSet($input: CreateLocationMutationInput!) { createLocation(input: $input) { clientMutationId internalId } }\n": typeof types.CreateLocationSetDocument,
    "\n  mutation UpdateLocationSet($input: UpdateLocationMutationInput!) { updateLocation(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateLocationSetDocument,
    "\n  mutation DeleteLocationSet($input: DeleteLocationMutationInput!) { deleteLocation(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteLocationSetDocument,
    "\n  query OpenSearchDashboards {\n    opensearchDashboard(first: 100, orderBy: [\"name\"]) {\n      edges { node { id uuid name url synchDisabled dateUpdated } }\n    }\n  }\n": typeof types.OpenSearchDashboardsDocument,
    "\n  mutation UpdateDashboardSet($input: UpdateOpenSearchDashboardMutationInput!) { updateDashboard(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateDashboardSetDocument,
    "\n  query SettingsPaymentPoints {\n    paymentPoint(isDeleted: false, first: 100, orderBy: [\"name\"]) {\n      edges { node { id uuid name location { id uuid name type parent { id uuid name } } ppm { id username } } }\n    }\n  }\n": typeof types.SettingsPaymentPointsDocument,
    "\n  query SettingsPaymentPlans {\n    paymentPlan(isDeleted: false, first: 100, orderBy: [\"code\"]) {\n      edges { node { id code name calculation benefitPlanId benefitPlanTypeName periodicity dateValidFrom dateValidTo jsonExt } }\n    }\n  }\n": typeof types.SettingsPaymentPlansDocument,
    "\n  query CalculationRules {\n    calculationRules { calculationRules { uuid calculationClassName description status } }\n  }\n": typeof types.CalculationRulesDocument,
    "\n  mutation CreatePaymentPointSet($input: CreatePaymentPointMutationInput!) { createPaymentPoint(input: $input) { clientMutationId internalId } }\n": typeof types.CreatePaymentPointSetDocument,
    "\n  mutation UpdatePaymentPointSet($input: UpdatePaymentPointMutationInput!) { updatePaymentPoint(input: $input) { clientMutationId internalId } }\n": typeof types.UpdatePaymentPointSetDocument,
    "\n  mutation DeletePaymentPointSet($input: DeletePaymentPointMutationInput!) { deletePaymentPoint(input: $input) { clientMutationId internalId } }\n": typeof types.DeletePaymentPointSetDocument,
    "\n  mutation CreatePaymentPlanSet($input: CreatePaymentPlanMutationInput!) { createPaymentPlan(input: $input) { clientMutationId internalId } }\n": typeof types.CreatePaymentPlanSetDocument,
    "\n  mutation UpdatePaymentPlanSet($input: UpdatePaymentPlanMutationInput!) { updatePaymentPlan(input: $input) { clientMutationId internalId } }\n": typeof types.UpdatePaymentPlanSetDocument,
    "\n  mutation DeletePaymentPlanSet($input: DeletePaymentPlanMutationInput!) { deletePaymentPlan(input: $input) { clientMutationId internalId } }\n": typeof types.DeletePaymentPlanSetDocument,
    "\n  query SettingsTaskGroups {\n    taskGroup(isDeleted: false, first: 100, orderBy: [\"code\"]) {\n      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username } } } } } }\n    }\n  }\n": typeof types.SettingsTaskGroupsDocument,
    "\n  mutation CreateTaskGroupSet($input: CreateTaskGroupMutationInput!) { createTaskGroup(input: $input) { clientMutationId internalId } }\n": typeof types.CreateTaskGroupSetDocument,
    "\n  mutation UpdateTaskGroupSet($input: UpdateTaskGroupMutationInput!) { updateTaskGroup(input: $input) { clientMutationId internalId } }\n": typeof types.UpdateTaskGroupSetDocument,
    "\n  mutation DeleteTaskGroupSet($input: DeleteTaskGroupMutationInput!) { deleteTaskGroup(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteTaskGroupSetDocument,
    "\n  query TaskGroupDetail($id: ID!) {\n    taskGroup(id: $id, first: 1) {\n      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username iUser { otherNames lastName email } } } } } } }\n    }\n  }\n": typeof types.TaskGroupDetailDocument,
    "\n  query UserPick($str: String) {\n    users(str: $str, first: 20, orderBy: [\"iUser__last_name\"]) {\n      edges { node { id username iUser { otherNames lastName email } } }\n    }\n  }\n": typeof types.UserPickDocument,
    "\n  query TaskList($first: Int, $offset: Int, $status: TaskStatus, $source: String, $entityIds: [UUID], $search: String) {\n    task(first: $first, offset: $offset, status: $status, source: $source, entityIds: $entityIds, entityString_Icontains: $search, isDeleted: false, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          source\n          entityId\n          entityString\n          status\n          businessEvent\n          businessStatus\n          businessData\n          dateCreated\n          userCreated { username }\n          taskGroup { id uuid code }\n        }\n      }\n    }\n  }\n": typeof types.TaskListDocument,
    "\n  mutation ResolveTask($input: ResolveTaskMutationInput!) {\n    resolveTask(input: $input) { clientMutationId internalId }\n  }\n": typeof types.ResolveTaskDocument,
    "\n  query TaskDetail($id: ID!) {\n    task(id: $id, first: 1) {\n      edges { node { id uuid source entityId entityString status businessEvent businessStatus businessData dateCreated dateUpdated userCreated { username } taskGroup { id uuid code } } }\n    }\n  }\n": typeof types.TaskDetailDocument,
    "\n  query InvoiceList($first: Int, $offset: Int, $code: String, $status: InvoiceStatus) {\n    invoice(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: [\"-dateInvoice\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          codeExt\n          dateInvoice\n          dateDue\n          datePayed\n          amountTotal\n          currencyCode\n          status\n          subjectTypeName\n          subject\n          thirdpartyTypeName\n          thirdparty\n          paymentReference\n        }\n      }\n    }\n  }\n": typeof types.InvoiceListDocument,
    "\n  query BillList($first: Int, $offset: Int, $code: String, $status: BillStatus) {\n    bill(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: [\"-dateBill\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          codeExt\n          dateBill\n          dateDue\n          datePayed\n          amountTotal\n          currencyCode\n          status\n          subjectTypeName\n          subject\n          thirdpartyTypeName\n          thirdparty\n          paymentReference\n        }\n      }\n    }\n  }\n": typeof types.BillListDocument,
    "\n  mutation CreateInvoicePayment($input: CreateInvoicePaymentMutationInput!) { createInvoicePayment(input: $input) { clientMutationId internalId } }\n": typeof types.CreateInvoicePaymentDocument,
    "\n  mutation CreateBillPayment($input: CreateBillPaymentMutationInput!) { createBillPayment(input: $input) { clientMutationId internalId } }\n": typeof types.CreateBillPaymentDocument,
    "\n  query BillDetail($id: ID!) {\n    bill(id: $id, first: 1) {\n      edges { node {\n        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal\n        dateBill dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty\n        dateCreated dateUpdated userCreated { username } userUpdated { username }\n        lineItemsBill(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }\n        paymentsBill(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }\n      } }\n    }\n  }\n": typeof types.BillDetailDocument,
    "\n  query InvoiceDetail($id: ID!) {\n    invoice(id: $id, first: 1) {\n      edges { node {\n        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal\n        dateInvoice dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty\n        dateCreated dateUpdated userCreated { username } userUpdated { username }\n        lineItems(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }\n        payments(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }\n      } }\n    }\n  }\n": typeof types.InvoiceDetailDocument,
    "\n  mutation DeleteBill($input: DeleteBillMutationInput!) { deleteBill(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteBillDocument,
    "\n  mutation DeleteInvoice($input: DeleteInvoiceMutationInput!) { deleteInvoice(input: $input) { clientMutationId internalId } }\n": typeof types.DeleteInvoiceDocument,
    "\n  query PaymentInvoicesBySubject($subject: UUID!) {\n    paymentInvoice(subjectIds: [$subject], first: 100, isDeleted: false, orderBy: [\"-datePayment\"]) {\n      edges { node { id codeTp codeExt codeReceipt label reconciliationStatus fees amountReceived datePayment paymentOrigin payerRef payerName } }\n    }\n  }\n": typeof types.PaymentInvoicesBySubjectDocument,
    "\n  query GlobalSearch($term: String!, $first: Int) {\n    globalSearch(term: $term, first: $first) {\n      type\n      id\n      uuid\n      label\n      sublabel\n    }\n  }\n": typeof types.GlobalSearchDocument,
};
const documents: Documents = {
    "\n  query MutationLogStatus($clientMutationId: String!) {\n    mutationLogs(clientMutationId: $clientMutationId) {\n      edges {\n        node {\n          id\n          status\n          error\n          clientMutationId\n          clientMutationLabel\n          jsonExt\n        }\n      }\n    }\n  }\n": types.MutationLogStatusDocument,
    "\n      mutation TestDelete($input: DeleteIndividualMutationInput!) {\n        deleteIndividual(input: $input) {\n          clientMutationId\n        }\n      }\n    ": types.TestDeleteDocument,
    "\n  mutation RefreshSession {\n    refreshToken {\n      refreshExpiresIn\n    }\n  }\n": types.RefreshSessionDocument,
    "\n  mutation CsrfToken {\n    getCsrfToken {\n      csrfToken\n    }\n  }\n": types.CsrfTokenDocument,
    "\n  mutation Login($username: String!, $password: String!) {\n    tokenAuth(username: $username, password: $password) {\n      refreshExpiresIn\n    }\n  }\n": types.LoginDocument,
    "\n  mutation Logout {\n    deleteTokenCookie {\n      deleted\n    }\n    deleteRefreshTokenCookie {\n      deleted\n    }\n  }\n": types.LogoutDocument,
    "\n  mutation RequestPasswordReset($input: ResetPasswordMutationInput!) {\n    resetPassword(input: $input) {\n      success\n      error\n    }\n  }\n": types.RequestPasswordResetDocument,
    "\n  mutation SetNewPassword($input: SetPasswordMutationInput!) {\n    setPassword(input: $input) {\n      success\n      error\n    }\n  }\n": types.SetNewPasswordDocument,
    "\n  query BenefitPlanList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $type: BenefitPlanType\n    $validFromGte: DateTime\n    $validFromLte: DateTime\n    $validFromGt: DateTime\n    $validToGte: DateTime\n    $validToLte: DateTime\n    $validToLt: DateTime\n  ) {\n    benefitPlan(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      search: $search\n      type: $type\n      dateValidFrom_Gte: $validFromGte\n      dateValidFrom_Lte: $validFromLte\n      dateValidFrom_Gt: $validFromGt\n      dateValidTo_Gte: $validToGte\n      dateValidTo_Lte: $validToLte\n      dateValidTo_Lt: $validToLt\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n          dateValidFrom\n          dateValidTo\n          maxBeneficiaries\n          institution\n          beneficiarySet(status: ACTIVE, isDeleted: false) {\n            totalCount\n          }\n          groupbeneficiarySet(status: ACTIVE, isDeleted: false) {\n            totalCount\n          }\n        }\n      }\n    }\n  }\n": types.BenefitPlanListDocument,
    "\n  query BenefitPlanCounts($now: DateTime) {\n    active: benefitPlan(dateValidFrom_Lte: $now, dateValidTo_Gte: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    upcoming: benefitPlan(dateValidFrom_Gt: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    ended: benefitPlan(dateValidTo_Lt: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    all: benefitPlan(isDeleted: false, first: 1) {\n      totalCount\n    }\n  }\n": types.BenefitPlanCountsDocument,
    "\n  query BenefitPlanDetail($id: ID!) {\n    benefitPlan(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n          dateValidFrom\n          dateValidTo\n          maxBeneficiaries\n          ceilingPerBeneficiary\n          institution\n          description\n          dateCreated\n          dateUpdated\n          hasPaymentPlans\n        }\n      }\n    }\n  }\n": types.BenefitPlanDetailDocument,
    "\n  query GroupBeneficiaryCounts($plan: ID!) {\n    all: groupBeneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }\n    potential: groupBeneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }\n    active: groupBeneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }\n    graduated: groupBeneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }\n    suspended: groupBeneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }\n  }\n": types.GroupBeneficiaryCountsDocument,
    "\n  query IndividualBeneficiaryCounts($plan: ID!) {\n    all: beneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }\n    potential: beneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }\n    active: beneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }\n    graduated: beneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }\n    suspended: beneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }\n  }\n": types.IndividualBeneficiaryCountsDocument,
    "\n  query GroupBeneficiaryList(\n    $plan: ID!\n    $first: Int\n    $offset: Int\n    $status: GroupBeneficiaryStatus\n    $code: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n  ) {\n    groupBeneficiary(\n      benefitPlan_Id: $plan\n      first: $first\n      offset: $offset\n      status: $status\n      group_Code_Icontains: $code\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isDeleted: false\n      orderBy: [\"group__code\"]\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          status\n          dateValidFrom\n          group {\n            id\n            uuid\n            code\n            location {\n              id\n              name\n              type\n              parent {\n                id\n                name\n                type\n              }\n            }\n            head {\n              id\n              uuid\n              firstName\n              lastName\n              dob\n              sexo\n              vulgo\n              numDocId\n              jsonExt\n            }\n          }\n        }\n      }\n    }\n  }\n": types.GroupBeneficiaryListDocument,
    "\n  query IndividualBeneficiaryList(\n    $plan: ID!\n    $first: Int\n    $offset: Int\n    $status: BeneficiaryStatus\n    $lastName: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n  ) {\n    beneficiary(\n      benefitPlan_Id: $plan\n      first: $first\n      offset: $offset\n      status: $status\n      individual_LastName_Icontains: $lastName\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isDeleted: false\n      orderBy: [\"individual__last_name\"]\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          status\n          dateValidFrom\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            distrito\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.IndividualBeneficiaryListDocument,
    "\n  query BenefitPlanHistory($id: ID!) {\n    benefitPlanHistory(id: $id, orderBy: [\"-version\"], first: 50) {\n      edges {\n        node {\n          id\n          version\n          name\n          maxBeneficiaries\n          dateValidFrom\n          dateValidTo\n          dateUpdated\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n": types.BenefitPlanHistoryDocument,
    "\n  mutation CreateBenefitPlan($input: CreateBenefitPlanMutationInput!) {\n    createBenefitPlan(input: $input) { clientMutationId internalId }\n  }\n": types.CreateBenefitPlanDocument,
    "\n  query BenefitPlanByMutation($clientMutationId: String!) {\n    benefitPlan(clientMutationId: $clientMutationId, first: 1) { edges { node { id } } }\n  }\n": types.BenefitPlanByMutationDocument,
    "\n  query BenefitPlanCode($code: String!) {\n    benefitPlan(code: $code, isDeleted: false, first: 1) { totalCount }\n  }\n": types.BenefitPlanCodeDocument,
    "\n  mutation CreateBeneficiary($input: CreateBeneficiaryMutationInput!) { createBeneficiary(input: $input) { clientMutationId internalId } }\n": types.CreateBeneficiaryDocument,
    "\n  mutation UpdateBeneficiary($input: UpdateBeneficiaryMutationInput!) { updateBeneficiary(input: $input) { clientMutationId internalId } }\n": types.UpdateBeneficiaryDocument,
    "\n  mutation CreateGroupBeneficiary($input: CreateGroupBeneficiaryMutationInput!) { createGroupBeneficiary(input: $input) { clientMutationId internalId } }\n": types.CreateGroupBeneficiaryDocument,
    "\n  mutation UpdateGroupBeneficiary($input: UpdateGroupBeneficiaryMutationInput!) { updateGroupBeneficiary(input: $input) { clientMutationId internalId } }\n": types.UpdateGroupBeneficiaryDocument,
    "\n  mutation UpdateBenefitPlan($input: UpdateBenefitPlanMutationInput!) { updateBenefitPlan(input: $input) { clientMutationId internalId } }\n": types.UpdateBenefitPlanDocument,
    "\n  mutation DeleteBenefitPlan($input: DeleteBenefitPlanMutationInput!) { deleteBenefitPlan(input: $input) { clientMutationId internalId } }\n": types.DeleteBenefitPlanDocument,
    "\n  mutation CloseBenefitPlan($input: CloseBenefitPlanMutationInput!) { closeBenefitPlan(input: $input) { clientMutationId internalId } }\n": types.CloseBenefitPlanDocument,
    "\n  query BeneficiaryExport($plan: ID!, $status: BeneficiaryStatus, $lastName: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {\n    beneficiaryExport(benefitPlan_Id: $plan, status: $status, individual_LastName_Icontains: $lastName, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)\n  }\n": types.BeneficiaryExportDocument,
    "\n  query GroupBeneficiaryExport($plan: ID!, $status: GroupBeneficiaryStatus, $code: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {\n    groupBeneficiaryExport(benefitPlan_Id: $plan, status: $status, group_Code_Icontains: $code, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)\n  }\n": types.GroupBeneficiaryExportDocument,
    "\n  query Locations($type: String, $parentUuid: String) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"name\"]) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n        }\n      }\n    }\n  }\n": types.LocationsDocument,
    "\n  query TicketLookups {\n    ticketPriorities(ativo: true, orderBy: [\"ordem\"]) {\n      edges { node { id uuid codigo nome ordem } }\n    }\n    ticketCategories(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome parent { id uuid } } }\n    }\n    ticketChannels(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n    ticketFlags(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n  }\n": types.TicketLookupsDocument,
    "\n  query TicketList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $statusIn: [TicketStatus]\n    $priorityId: ID\n    $categoryId: ID\n    $channelId: ID\n    $flagsId: ID\n    $myQueue: Boolean\n    $involvesChildren: Boolean\n    $isAnonymous: Boolean\n    $functionalAreaId: ID\n    $reporterDistrictId: ID\n    $attendingStaffId: ID\n  ) {\n    tickets(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      search: $search\n      status_In: $statusIn\n      priorityId: $priorityId\n      categoryId: $categoryId\n      channelId: $channelId\n      flagsId: $flagsId\n      myQueue: $myQueue\n      involvesChildren: $involvesChildren\n      isAnonymous: $isAnonymous\n      functionalAreaId: $functionalAreaId\n      reporterDistrictId: $reporterDistrictId\n      attendingStaff_Id: $attendingStaffId\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          title\n          description\n          status\n          dateCreated\n          dueDate\n          isAnonymous\n          reporterName\n          reporterFirstName\n          reporterLastName\n          priority { id uuid codigo nome ordem }\n          category { id uuid nome }\n          channel { id uuid nome }\n          attendingStaff { id username }\n        }\n      }\n    }\n  }\n": types.TicketListDocument,
    "\n  query TicketCounts {\n    mine: tickets(myQueue: true, first: 1) { totalCount }\n    received: tickets(status_In: [RECEIVED], first: 1) { totalCount }\n    pending: tickets(status_In: [OPEN, IN_PROGRESS], first: 1) { totalCount }\n    resolved: tickets(status_In: [RESOLVED], first: 1) { totalCount }\n    closed: tickets(status_In: [CLOSED, REJECTED], first: 1) { totalCount }\n  }\n": types.TicketCountsDocument,
    "\n  query TicketDetail($id: ID!) {\n    tickets(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          code\n          title\n          description\n          status\n          resolutionAgreements\n          dateCreated\n          dateUpdated\n          dateOfIncident\n          dueDate\n          isAnonymous\n          involvesChildren\n          reporterId\n          reporterTypeName\n          reporterName\n          reporterFirstName\n          reporterLastName\n          reporterPhone\n          reporterIdNumber\n          reporterLocality\n          reporterDistrict { id uuid name }\n          reporterNia\n          reporterGender\n          reporterDob\n          reporterOtherContact\n          functionalArea { id name }\n          admittedBy { username }\n          admissionDate\n          rejectionReason\n          resolutionDate\n          resolvedBy { username }\n          involvedParties { edges { node { id nome } } }\n          priority { id uuid codigo nome ordem }\n          category { id uuid nome parent { id nome } }\n          channel { id uuid nome }\n          flags { id uuid nome }\n          attendingStaff { id username }\n          userCreated { username }\n          attachmentsCount\n        }\n      }\n    }\n  }\n": types.TicketDetailDocument,
    "\n  query TicketByMutation($clientMutationId: String!) {\n    tickets(clientMutationId: $clientMutationId, first: 1) {\n      edges { node { id } }\n    }\n  }\n": types.TicketByMutationDocument,
    "\n  query TicketComments($ticket: ID!) {\n    comments(ticket_Id: $ticket, orderBy: [\"-dateCreated\"], first: 100) {\n      edges {\n        node {\n          id\n          comment\n          isResolution\n          dateCreated\n          commenterFirstName\n          commenterLastName\n          userCreated { username }\n        }\n      }\n    }\n  }\n": types.TicketCommentsDocument,
    "\n  mutation CreateTicket($input: CreateTicketMutationInput!) {\n    createTicket(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketDocument,
    "\n  mutation UpdateTicket($input: UpdateTicketMutationInput!) {\n    updateTicket(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketDocument,
    "\n  mutation CreateComment($input: CreateCommentMutationInput!) {\n    createComment(input: $input) { clientMutationId internalId }\n  }\n": types.CreateCommentDocument,
    "\n  mutation AdmitTicket($input: AdmitTicketMutationInput!) {\n    admitTicket(input: $input) { clientMutationId internalId }\n  }\n": types.AdmitTicketDocument,
    "\n  mutation ResolveTicket($input: ResolveTicketMutationInput!) {\n    resolveTicket(input: $input) { clientMutationId internalId }\n  }\n": types.ResolveTicketDocument,
    "\n  mutation ReopenTicket($input: ReopenTicketMutationInput!) {\n    reopenTicket(input: $input) { clientMutationId internalId }\n  }\n": types.ReopenTicketDocument,
    "\n  mutation RejectTicket($input: RejectTicketMutationInput!) {\n    rejectTicket(input: $input) { clientMutationId internalId }\n  }\n": types.RejectTicketDocument,
    "\n  query FunctionalAreas {\n    role(first: 100, isBlocked: false) { edges { node { id uuid name } } }\n  }\n": types.FunctionalAreasDocument,
    "\n  query InvolvedParties {\n    ticketInvolvedParties(first: 100, ativo: true) { edges { node { id codigo nome } } }\n  }\n": types.InvolvedPartiesDocument,
    "\n  # ticketAttachments(ticket_Id:) always fails on the server (its resolver reads a \"ticket_id\" argument that does\n  # not exist): read them through the ticket instead.\n  query TicketAttachments($ticket: ID!) {\n    tickets(id: $ticket, first: 1) { edges { node { id attachments(first: 100) {\n      edges { node { id title filename mime date generalType url predefinedType { id ticketAttachmentType } } }\n    } } } }\n  }\n": types.TicketAttachmentsDocument,
    "\n  query TicketAttachmentDocument($ticket: ID!, $id: ID!) {\n    tickets(id: $ticket, first: 1) { edges { node { id attachments(id: $id, first: 1) { edges { node { id filename mime document } } } } } }\n  }\n": types.TicketAttachmentDocumentDocument,
    "\n  query TicketAttachmentTypes {\n    ticketAttachmentType(ticketGeneralType: FILE, first: 50) { edges { node { id ticketAttachmentType validityTo } } }\n  }\n": types.TicketAttachmentTypesDocument,
    "\n  mutation CreateTicketAttachment($input: CreateTicketAttachmentMutationInput!) {\n    createTicketAttachment(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketAttachmentDocument,
    "\n  mutation DeleteTicketAttachment($input: DeleteTicketAttachmentMutationInput!) {\n    deleteTicketAttachment(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketAttachmentDocument,
    "\n  mutation DeleteTicket($input: DeleteTicketMutationInput!) {\n    deleteTicket(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketDocument,
    "\n  query StaffUsers($first: Int, $offset: Int) {\n    users(first: $first, offset: $offset, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { otherNames lastName } } }\n    }\n  }\n": types.StaffUsersDocument,
    "\n  query GroupList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $hasChild: Boolean\n    $isIdProblem: Boolean\n  ) {\n    group(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      hasChild: $hasChild\n      isIdProblem: $isIdProblem\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.GroupListDocument,
    "\n  query GroupDetail($id: ID!) {\n    group(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          dateCreated\n          dateUpdated\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.GroupDetailDocument,
    "\n  mutation CreateGroup($input: CreateGroupMutationInput!) {\n    createGroup(input: $input) { clientMutationId internalId }\n  }\n": types.CreateGroupDocument,
    "\n  mutation UpdateGroup($input: UpdateGroupMutationInput!) {\n    updateGroup(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateGroupDocument,
    "\n  mutation DeleteGroup($input: DeleteGroupMutationInput!) {\n    deleteGroup(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteGroupDocument,
    "\n  mutation AddIndividualToGroup($input: CreateGroupIndividualMutationInput!) {\n    addIndividualToGroup(input: $input) { clientMutationId internalId }\n  }\n": types.AddIndividualToGroupDocument,
    "\n  mutation EditIndividualInGroup($input: UpdateGroupIndividualMutationInput!) {\n    editIndividualInGroup(input: $input) { clientMutationId internalId }\n  }\n": types.EditIndividualInGroupDocument,
    "\n  mutation RemoveIndividualFromGroup($input: DeleteGroupIndividualMutationInput!) {\n    removeIndividualFromGroup(input: $input) { clientMutationId internalId }\n  }\n": types.RemoveIndividualFromGroupDocument,
    "\n  query HomeSummary {\n    dashboardSummary {\n      individualsCount\n      householdsCount\n      openTicketsCount\n      pendingPayrollsCount\n      monthlyPayments {\n        month\n        count\n        amount\n      }\n    }\n  }\n": types.HomeSummaryDocument,
    "\n  query RecentActivity($first: Int) {\n    mutationLogs(first: $first, orderBy: [\"-requestDateTime\"]) {\n      edges {\n        node {\n          id\n          clientMutationLabel\n          requestDateTime\n          status\n          user {\n            username\n          }\n        }\n      }\n    }\n  }\n": types.RecentActivityDocument,
    "\n  query Workflows($group: String) { workflow(group: $group) { name group } }\n": types.WorkflowsDocument,
    "\n  query IndividualUploadHistory($first: Int, $offset: Int) {\n    individualDataUploadHistory(first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }\n    }\n  }\n": types.IndividualUploadHistoryDocument,
    "\n  query BeneficiaryUploadHistory($plan: ID, $first: Int, $offset: Int) {\n    beneficiaryDataUploadHistory(benefitPlan_Id: $plan, first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } benefitPlan { id code name } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }\n    }\n  }\n": types.BeneficiaryUploadHistoryDocument,
    "\n  query IndividualList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $isIdProblem: Boolean\n    $isChild: Boolean\n    $isDeleted: Boolean = false\n  ) {\n    individual(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isIdProblem: $isIdProblem\n      isChild: $isChild\n      isDeleted: $isDeleted\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          distrito\n          location {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n": types.IndividualListDocument,
    "\n  query IndividualDetail($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          contactoTelefonico\n          dateCreated\n          dateUpdated\n          version\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n              parent {\n                id\n                uuid\n                name\n                type\n              }\n            }\n          }\n          groupindividuals {\n            edges {\n              node {\n                id\n                role\n                recipientType\n                group {\n                  id\n                  uuid\n                  code\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n": types.IndividualDetailDocument,
    "\n  query IndividualByMutation($clientMutationId: String!) {\n    individual(clientMutationId: $clientMutationId, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n        }\n      }\n    }\n  }\n": types.IndividualByMutationDocument,
    "\n  query IndividualHistory($id: ID!, $first: Int) {\n    individualHistory(id: $id, first: $first, orderBy: [\"-version\"]) {\n      edges {\n        node {\n          historyId\n          version\n          dateUpdated\n          firstName\n          lastName\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n": types.IndividualHistoryDocument,
    "\n  query GroupMembers($groupId: ID!) {\n    groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          role\n          recipientType\n          jsonExt\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.GroupMembersDocument,
    "\n  mutation CreateIndividual($input: CreateIndividualMutationInput!) {\n    createIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": types.CreateIndividualDocument,
    "\n  mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {\n    updateIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": types.UpdateIndividualDocument,
    "\n  mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {\n    deleteIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": types.DeleteIndividualDocument,
    "\n  query DuplicateCandidates($lastName: String, $dob: Date) {\n    individual(lastName_Iexact: $lastName, dob: $dob, first: 3, isDeleted: false) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          location {\n            name\n          }\n        }\n      }\n    }\n  }\n": types.DuplicateCandidatesDocument,
    "\n  mutation UndoDeleteIndividual($input: UndoDeleteIndividualMutationInput!) { undoDeleteIndividual(input: $input) { clientMutationId internalId } }\n": types.UndoDeleteIndividualDocument,
    "\n  query UploadPlans {\n    benefitPlan(first: 100, isDeleted: false, orderBy: [\"name\"]) { edges { node { id code name } } }\n  }\n": types.UploadPlansDocument,
    "\n  query UploadPayrolls {\n    payroll(first: 100, isDeleted: false, orderBy: [\"-dateCreated\"]) { edges { node { id uuid name status } } }\n  }\n": types.UploadPayrollsDocument,
    "\n  query PayrollList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $statusIn: [PayrollStatus]\n    $cycle: ID\n    $plan: ID\n    $method: String\n  ) {\n    payroll(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      name_Icontains: $search\n      status_In: $statusIn\n      paymentCycle_Id: $cycle\n      paymentPlan_Id: $plan\n      paymentMethod: $method\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          name\n          status\n          paymentMethod\n          paymentDate\n          dateCreated\n          benefitPlanNameCode\n          paymentCycle { id code }\n          paymentPlan { id name }\n          bistpSummary { total reconciled rejected pending skippedNib sendFailed }\n        }\n      }\n    }\n  }\n": types.PayrollListDocument,
    "\n  query PayrollCounts {\n    pending: payroll(status_In: [PENDING_APPROVAL], isDeleted: false, first: 1) { totalCount }\n    approved: payroll(status_In: [APPROVE_FOR_PAYMENT], isDeleted: false, first: 1) { totalCount }\n    reconciled: payroll(status_In: [RECONCILED], isDeleted: false, first: 1) { totalCount }\n    rejected: payroll(status_In: [REJECTED], isDeleted: false, first: 1) { totalCount }\n  }\n": types.PayrollCountsDocument,
    "\n  query PayrollFilterOptions {\n    paymentCycle(first: 100, orderBy: [\"-startDate\"], isDeleted: false) {\n      edges { node { id uuid code startDate endDate } }\n    }\n  }\n": types.PayrollFilterOptionsDocument,
    "\n  query PayrollDetail($id: ID!) {\n    payroll(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          name\n          status\n          paymentMethod\n          paymentDate\n          dateCreated\n          dateUpdated\n          dateValidFrom\n          dateValidTo\n          benefitPlanNameCode\n          userCreated { username }\n          paymentCycle { id code startDate endDate }\n          paymentPlan { id name code }\n          paymentPoint { id name location { id name } }\n          bistpSummary { total reconciled rejected pending skippedNib sendFailed }\n        }\n      }\n    }\n  }\n": types.PayrollDetailDocument,
    "\n  query PayrollSummary($payrollId: String!) {\n    benefitsSummary(payrollId: $payrollId) { totalAmountDue totalAmountReceived }\n  }\n": types.PayrollSummaryDocument,
    "\n  query PayrollBenefits($payroll: UUID!, $first: Int, $offset: Int, $statusIn: [BenefitConsumptionStatus], $lastName: String) {\n    benefitConsumptionByPayroll(payrollUuid: $payroll, first: $first, offset: $offset, status_In: $statusIn, individual_LastName_Icontains: $lastName, isDeleted: false) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          amount\n          status\n          receipt\n          paymentDate\n          jsonExt\n          nia\n          beneficiaryStatus\n          individual { id uuid firstName lastName dob vulgo distrito numDocId nib jsonExt }\n        }\n      }\n    }\n  }\n": types.PayrollBenefitsDocument,
    "\n  mutation RejectPayroll($input: RejectPayrollMutationInput!) {\n    rejectPayroll(input: $input) { clientMutationId internalId }\n  }\n": types.RejectPayrollDocument,
    "\n  mutation ClosePayroll($input: ClosePayrollMutationInput!) {\n    closePayroll(input: $input) { clientMutationId internalId }\n  }\n": types.ClosePayrollDocument,
    "\n  query PaymentCycleList($first: Int, $offset: Int, $search: String, $status: PaymentCycleStatus) {\n    paymentCycle(first: $first, offset: $offset, code_Icontains: $search, status: $status, isDeleted: false, orderBy: [\"-startDate\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          startDate\n          endDate\n          status\n          dateCreated\n        }\n      }\n    }\n  }\n": types.PaymentCycleListDocument,
    "\n  query PayrollFormOptions($benefitPlanId: String) {\n    paymentPlan(benefitPlanId: $benefitPlanId, isDeleted: false, first: 50) {\n      edges { node { id code name benefitPlanId periodicity } }\n    }\n    paymentPoint(isDeleted: false, first: 100) {\n      edges { node { id name location { id name } } }\n    }\n    paymentCycle(first: 50, orderBy: [\"-startDate\"], isDeleted: false) {\n      edges { node { id code startDate endDate status } }\n    }\n  }\n": types.PayrollFormOptionsDocument,
    "\n  mutation CreatePayroll($input: CreatePayrollMutationInput!) {\n    createPayroll(input: $input) { clientMutationId internalId }\n  }\n": types.CreatePayrollDocument,
    "\n  mutation UpdatePayrollPaymentDate($input: UpdatePayrollPaymentDateMutationInput!) {\n    updatePayrollPaymentDate(input: $input) { clientMutationId internalId }\n  }\n": types.UpdatePayrollPaymentDateDocument,
    "\n  mutation MakePaymentForPayroll($input: MakePaymentForPayrollMutationInput!) {\n    makePaymentForPayroll(input: $input) { clientMutationId internalId }\n  }\n": types.MakePaymentForPayrollDocument,
    "\n  query ReconciliationUploads($payroll: ID, $first: Int, $offset: Int) {\n    csvReconciliationUpload(payroll_Id: $payroll, first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid fileName status error jsonExt dateCreated userCreated { username } } }\n    }\n  }\n": types.ReconciliationUploadsDocument,
    "\n  mutation CreatePaymentCycle($input: CreatePaymentCycleMutationInput!) { createPaymentCycle(input: $input) { clientMutationId internalId } }\n": types.CreatePaymentCycleDocument,
    "\n  mutation UpdatePaymentCycle($input: UpdatePaymentCycleMutationInput!) { updatePaymentCycle(input: $input) { clientMutationId internalId } }\n": types.UpdatePaymentCycleDocument,
    "\n  mutation DeletePayroll($input: DeletePayrollMutationInput!) { deletePayroll(input: $input) { clientMutationId internalId } }\n": types.DeletePayrollDocument,
    "\n  query PepLookups {\n    modulosPep(ativo: true, orderBy: [\"ordem\"]) {\n      edges { node { id uuid codigo nome ordem } }\n    }\n    tiposEncaminhamento(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n  }\n": types.PepLookupsDocument,
    "\n  query SessaoList($first: Int, $offset: Int, $codigo: String, $distritoId: ID, $moduloId: ID, $status: SessaoPEPStatus) {\n    sessoesPep(first: $first, offset: $offset, codigoSessao_Icontains: $codigo, distritoId: $distritoId, moduloId: $moduloId, status: $status, orderBy: [\"-dataSessao\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          codigoSessao\n          dataSessao\n          horaSessao\n          zona\n          numeroFamilias\n          temSupervisao\n          status\n          distrito { id name }\n          modulo { id codigo nome }\n          grupoFamilia { id codigo nome }\n          tecnicosFormadores { id username }\n          presencas(first: 1) { totalCount }\n          execucao { id }\n          supervisoes(first: 1) { totalCount }\n        }\n      }\n    }\n  }\n": types.SessaoListDocument,
    "\n  query SessaoDetail($id: ID!) {\n    sessaoPep(id: $id) {\n      id\n      uuid\n      codigoSessao\n      dataPlanejamento\n      dataSessao\n      horaSessao\n      diaSemana\n      zona\n      numeroFamilias\n      tempoDeslocamento\n      temSupervisao\n      status\n      feedbackDocumentacao\n      observacoes\n      mesModuloAnterior\n      distrito { id uuid name }\n      modulo { id codigo nome }\n      grupoFamilia { id codigo nome numeroFamilias localidade { id name } }\n      coordenadorDistrital { id username }\n      tecnicoSocial { id username }\n      tecnicosFormadores { id username }\n      presencas(first: 100) {\n        totalCount\n        edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { id nome } } }\n      }\n      execucao { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia }\n      supervisoes(first: 20) {\n        edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos } }\n      }\n    }\n  }\n": types.SessaoDetailDocument,
    "\n  query GrupoFamiliarList($first: Int, $offset: Int, $search: String, $distritoId: String, $ativo: Boolean) {\n    gruposFamiliares(first: $first, offset: $offset, nome_Icontains: $search, distritoId: $distritoId, ativo: $ativo, orderBy: [\"codigo\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          codigo\n          nome\n          numeroFamilias\n          ativo\n          distrito { id name }\n          localidade { id name }\n          sessaopepSet(first: 1) { totalCount }\n        }\n      }\n    }\n  }\n": types.GrupoFamiliarListDocument,
    "\n  query EncaminhamentoList($first: Int, $offset: Int, $search: String, $status: EncaminhamentoSessaoStatus) {\n    encaminhamentosSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, status: $status, orderBy: [\"-dataEncaminhamento\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          codigoEncaminhamento\n          nomeFamilia\n          familiaId\n          descricao\n          status\n          dataEncaminhamento\n          dataConclusao\n          tipoEncaminhamento { id nome }\n          tecnicoResponsavel { id username }\n          observacoes\n          sessao { id codigoSessao }\n        }\n      }\n    }\n  }\n": types.EncaminhamentoListDocument,
    "\n  query RelatoriosDistritais($first: Int, $offset: Int, $ano: Int) {\n    relatoriosDistritais(first: $first, offset: $offset, ano: $ano, orderBy: [\"-periodoInicio\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          periodo\n          ano\n          periodoInicio\n          periodoFim\n          numeroSessoesConduzidas\n          numeroSessoesEsperadas\n          numeroFamiliasPresentes\n          numeroFamiliasEsperadas\n          percentualSessoes\n          percentualFamilias\n          numeroLocalidadesAtendidas\n          numeroFamiliasAtendidas\n          numeroTecnicosFormadores\n          numeroFamiliasMigraram\n          numeroSessoesPerdidas\n          observacoes\n          dadosTecnicos\n          dadosEncaminhamentos\n          distrito { id uuid name }\n          coordenadorDistrital { id username }\n          tecnicoAdministrativo { id username }\n        }\n      }\n    }\n  }\n": types.RelatoriosDistritaisDocument,
    "\n  query Roteiros($first: Int, $offset: Int) {\n    roteirosReuniaoBimestral(first: $first, offset: $offset, orderBy: [\"-dataReuniao\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          dataReuniao\n          horario\n          principaisDesafios\n          oportunidadesMelhoria\n          apreciacaoRelatorios\n          planoAcao\n          proximaReuniao\n          dataProximaReuniao\n          participantes\n          participantesManuais\n          resumoDaAgenda\n          coordenadorNacional { id username }\n        }\n      }\n    }\n  }\n": types.RoteirosDocument,
    "\n  query RelatoriosSupervisao($first: Int, $offset: Int, $ano: Int) {\n    relatoriosSupervisaoBimestral(first: $first, offset: $offset, ano: $ano, orderBy: [\"-ano\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          periodo\n          ano\n          numeroSessoes\n          numeroTecnicosFormadores\n          observacoes\n          supervisores\n          avaliacoesTecnicos\n          sessoesPep\n          modulosDificuldade\n          distrito { id uuid name }\n        }\n      }\n    }\n  }\n": types.RelatoriosSupervisaoDocument,
    "\n  query PepUsers($first: Int, $offset: Int) {\n    users(first: $first, offset: $offset, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { otherNames lastName } } }\n    }\n  }\n": types.PepUsersDocument,
    "\n  mutation CreateSessaoPep($input: CreateSessaoPEPMutationInput!) {\n    createSessaoPep(input: $input) { clientMutationId internalId }\n  }\n": types.CreateSessaoPepDocument,
    "\n  mutation CreatePresencaSessao($input: CreatePresencaSessaoMutationInput!) {\n    createPresencaSessao(input: $input) { clientMutationId internalId }\n  }\n": types.CreatePresencaSessaoDocument,
    "\n  mutation RegistrarPresencasBatch($input: RegistrarPresencasBatchMutationInput!) {\n    registrarPresencasBatch(input: $input) { clientMutationId internalId }\n  }\n": types.RegistrarPresencasBatchDocument,
    "\n  mutation CreateExecucaoSessao($input: CreateExecucaoSessaoMutationInput!) {\n    createExecucaoSessao(input: $input) { clientMutationId internalId }\n  }\n": types.CreateExecucaoSessaoDocument,
    "\n  mutation CreateSupervisaoSessao($input: CreateSupervisaoSessaoMutationInput!) {\n    createSupervisaoSessao(input: $input) { clientMutationId internalId }\n  }\n": types.CreateSupervisaoSessaoDocument,
    "\n  mutation CreateEncaminhamento($input: CreateEncaminhamentoMutationInput!) {\n    createEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": types.CreateEncaminhamentoDocument,
    "\n  mutation UpdateEncaminhamento($input: UpdateEncaminhamentoMutationInput!) {\n    updateEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateEncaminhamentoDocument,
    "\n  mutation CreateRelatorioDistrital($input: CreateRelatorioDistritalMutationInput!) {\n    createRelatorioDistrital(input: $input) { clientMutationId internalId }\n  }\n": types.CreateRelatorioDistritalDocument,
    "\n  mutation UpdateRelatorioDistrital($input: UpdateRelatorioDistritalMutationInput!) {\n    updateRelatorioDistrital(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateRelatorioDistritalDocument,
    "\n  mutation CreateRelatorioSupervisao($input: CreateRelatorioSupervisaoMutationInput!) {\n    createRelatorioSupervisao(input: $input) { clientMutationId internalId }\n  }\n": types.CreateRelatorioSupervisaoDocument,
    "\n  mutation UpdateRelatorioSupervisao($input: UpdateRelatorioSupervisaoMutationInput!) {\n    updateRelatorioSupervisao(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateRelatorioSupervisaoDocument,
    "\n  mutation CreateRoteiroReuniao($input: CreateRoteiroReuniaoMutationInput!) {\n    createRoteiroReuniao(input: $input) { clientMutationId internalId }\n  }\n": types.CreateRoteiroReuniaoDocument,
    "\n  mutation UpdateRoteiroReuniao($input: UpdateRoteiroReuniaoMutationInput!) {\n    updateRoteiroReuniao(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateRoteiroReuniaoDocument,
    "\n  mutation CreateGrupoFamiliar($input: CreateGrupoFamiliarMutationInput!) { createGrupoFamiliar(input: $input) { clientMutationId internalId } }\n": types.CreateGrupoFamiliarDocument,
    "\n  mutation UpdateGrupoFamiliar($input: UpdateGrupoFamiliarMutationInput!) { updateGrupoFamiliar(input: $input) { clientMutationId internalId } }\n": types.UpdateGrupoFamiliarDocument,
    "\n  mutation DeleteGrupoFamiliar($input: DeleteGrupoFamiliarMutationInput!) { deleteGrupoFamiliar(input: $input) { clientMutationId internalId } }\n": types.DeleteGrupoFamiliarDocument,
    "\n  mutation UpdateSessaoPep($input: UpdateSessaoPEPMutationInput!) { updateSessaoPep(input: $input) { clientMutationId internalId } }\n": types.UpdateSessaoPepDocument,
    "\n  mutation DeleteSessaoPep($input: DeleteSessaoPEPMutationInput!) { deleteSessaoPep(input: $input) { clientMutationId internalId } }\n": types.DeleteSessaoPepDocument,
    "\n  query PresencasList($first: Int, $offset: Int, $search: String, $estado: PresencaSessaoEstado) {\n    presencasSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, estado: $estado) {\n      totalCount\n      edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { nome } sessao { id codigoSessao dataSessao distrito { name } } } }\n    }\n  }\n": types.PresencasListDocument,
    "\n  query ExecucoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {\n    execucoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: [\"-dataExecucao\"]) {\n      totalCount\n      edges { node { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia sessao { id codigoSessao distrito { name } } } }\n    }\n  }\n": types.ExecucoesListDocument,
    "\n  query SupervisoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {\n    supervisoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: [\"-dataSupervisao\"]) {\n      totalCount\n      edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos sessao { id codigoSessao distrito { name } } } }\n    }\n  }\n": types.SupervisoesListDocument,
    "\n  query PepFamilyHead($id: ID) {\n    individual(id: $id, first: 1) { edges { node { uuid firstName lastName } } }\n  }\n": types.PepFamilyHeadDocument,
    "\n  query PepFamilyGroupHead($id: ID) {\n    group(id: $id, first: 1) { edges { node { uuid code head { firstName lastName } } } }\n  }\n": types.PepFamilyGroupHeadDocument,
    "\n  query GrupoFamiliarDetail($codigo: String, $sFirst: Int, $sOffset: Int) {\n    gruposFamiliares(codigo: $codigo, first: 1) {\n      edges { node {\n        id uuid codigo nome numeroFamilias ativo\n        distrito { id uuid name } localidade { id name }\n        sessaopepSet(first: $sFirst, offset: $sOffset) { totalCount edges { node { id uuid codigoSessao dataSessao status } } }\n      } }\n    }\n  }\n": types.GrupoFamiliarDetailDocument,
    "\n  query GrupoFamiliarMembros($codigo: String, $ativos: Boolean, $search: String, $first: Int = 100, $offset: Int = 0) {\n    gruposFamiliares(codigo: $codigo, first: 1) {\n      edges { node { id membros(first: $first, offset: $offset, ativos: $ativos, search: $search) {\n        totalCount\n        edges { node { id uuid dataEntrada dataSaida observacoes agregado { id uuid code head { id uuid firstName lastName } location { name } } } }\n      } } }\n    }\n  }\n": types.GrupoFamiliarMembrosDocument,
    "\n  query GruposDoAgregado($agregadoId: String) {\n    gruposFamiliares(agregadoId: $agregadoId, first: 5) { edges { node { id codigo nome } } }\n  }\n": types.GruposDoAgregadoDocument,
    "\n  mutation AdicionarFamiliasGrupo($input: AdicionarFamiliasGrupoMutationInput!) {\n    adicionarFamiliasGrupo(input: $input) { clientMutationId internalId }\n  }\n": types.AdicionarFamiliasGrupoDocument,
    "\n  mutation RemoverFamiliaGrupo($input: RemoverFamiliaGrupoMutationInput!) {\n    removerFamiliaGrupo(input: $input) { clientMutationId internalId }\n  }\n": types.RemoverFamiliaGrupoDocument,
    "\n  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {\n    changePassword(input: $input) {\n      clientMutationId\n    }\n  }\n": types.ChangeMyPasswordDocument,
    "\n  query RegistryIndicators($loc: String, $level: Int) {\n    individuals: individual(first: 1, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    women: individual(first: 1, sex: \"F\", parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    children: individual(first: 1, isChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    idProblems: individual(first: 1, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groups: group(first: 1, isDeleted: false, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groupsWithChild: group(first: 1, isDeleted: false, hasChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groupIdProblems: group(first: 1, isDeleted: false, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n  }\n": types.RegistryIndicatorsDocument,
    "\n  query InvoiceCounts {\n    draft: invoice(status: A_0, isDeleted: false, first: 1) { totalCount }\n    validated: invoice(status: A_1, isDeleted: false, first: 1) { totalCount }\n    paid: invoice(status: A_2, isDeleted: false, first: 1) { totalCount }\n    unpaid: invoice(status: A_6, isDeleted: false, first: 1) { totalCount }\n    reconciled: invoice(status: A_7, isDeleted: false, first: 1) { totalCount }\n    cancelled: invoice(status: A_3, isDeleted: false, first: 1) { totalCount }\n  }\n": types.InvoiceCountsDocument,
    "\n  query RoleList($first: Int, $offset: Int, $str: String, $isBlocked: Boolean, $isSystem: Boolean) {\n    role(first: $first, offset: $offset, str: $str, isBlocked: $isBlocked, isSystem: $isSystem, orderBy: [\"name\"]) {\n      totalCount\n      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom rights(first: 1) { totalCount } } }\n    }\n  }\n": types.RoleListDocument,
    "\n  query RoleDetail($uuid: String!) {\n    role(uuid: $uuid, first: 1) {\n      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom } }\n    }\n  }\n": types.RoleDetailDocument,
    "\n  query ModulesPermissions { modulesPermissions { modulePermsList { moduleName permissions { permsName permsValue } } } }\n": types.ModulesPermissionsDocument,
    "\n  mutation CreateRole($input: CreateRoleMutationInput!) { createRole(input: $input) { clientMutationId internalId } }\n": types.CreateRoleDocument,
    "\n  mutation UpdateRole($input: UpdateRoleMutationInput!) { updateRole(input: $input) { clientMutationId internalId } }\n": types.UpdateRoleDocument,
    "\n  mutation DuplicateRole($input: DuplicateRoleMutationInput!) { duplicateRole(input: $input) { clientMutationId internalId } }\n": types.DuplicateRoleDocument,
    "\n  mutation DeleteRole($input: DeleteRoleMutationInput!) { deleteRole(input: $input) { clientMutationId internalId } }\n": types.DeleteRoleDocument,
    "\n  query RoleRights($uuid: String!, $first: Int, $offset: Int) {\n    roleRight(role_Uuid: $uuid, first: $first, offset: $offset) { totalCount edges { node { rightId } } }\n  }\n": types.RoleRightsDocument,
    "\n  query UserList($first: Int, $offset: Int, $str: String, $roleId: Int, $districtId: Int, $showDeleted: Boolean) {\n    users(first: $first, offset: $offset, str: $str, roleId: $roleId, districtId: $districtId, showDeleted: $showDeleted, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }\n    }\n  }\n": types.UserListDocument,
    "\n  query UserDetail($id: ID!) {\n    users(id: $id, first: 1) {\n      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }\n    }\n  }\n": types.UserDetailDocument,
    "\n  mutation CreateUser($input: CreateUserMutationInput!) { createUser(input: $input) { clientMutationId internalId } }\n": types.CreateUserDocument,
    "\n  mutation UpdateUser($input: UpdateUserMutationInput!) { updateUser(input: $input) { clientMutationId internalId } }\n": types.UpdateUserDocument,
    "\n  mutation DeleteUser($input: DeleteUserMutationInput!) { deleteUser(input: $input) { clientMutationId internalId } }\n": types.DeleteUserDocument,
    "\n  query SchoolLookups($first: Int, $offset: Int) {\n    escolas(ativo: true, orderBy: [\"nome\"], first: $first, offset: $offset) {\n      totalCount\n      edges { node { id uuid nome codigo distrito { id name } } }\n    }\n  }\n": types.SchoolLookupsDocument,
    "\n  query ModulosEducacionais($first: Int, $offset: Int, $search: String, $escolaId: String, $distritoId: String, $faixa: ModuloEducacionalFaixaDeFaltas, $nia: String) {\n    modulosEducacionais(first: $first, offset: $offset, search: $search, escolaId: $escolaId, distritoId: $distritoId, faixaDeFaltas: $faixa, nia: $nia, orderBy: [\"nome\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          nome\n          idade\n          sexo\n          anoRegisto\n          nomeEncarregado\n          faixaDeFaltas\n          disciplinas { numeroDeFaltas }\n          aproveitamentoPrimeiroTrimestre\n          dadosEscolaresCorrectos\n          escolaridadeActual\n          escola { id nome distrito { id name } }\n          escolaActual { id nome distrito { id name } }\n          classe { id nome }\n          classeQueFrequenta { id nome }\n          aluno { id nia individual { id uuid } distrito { id name } }\n        }\n      }\n    }\n  }\n": types.ModulosEducacionaisDocument,
    "\n  query SchoolFormLookups {\n    classes(ativo: true, orderBy: [\"ordem\"], first: 50) {\n      edges { node { id codigo nome nivel ordem disciplinasAssociadas(first: 50) { edges { node { id quantidadeFaltasAceitaveis limiteFaltas disciplina { id nome nivel quantidadeFaltasAceitaveis } } } } } }\n    }\n    disciplinas(ativo: true, orderBy: [\"nome\"], first: 100) { edges { node { id nome nivel quantidadeFaltasAceitaveis } } }\n  }\n": types.SchoolFormLookupsDocument,
    "\n  query AlunoList($first: Int, $offset: Int, $search: String, $sexo: AlunoSexo, $distritoId: ID, $escolaId: ID, $escolaridadeActual: AlunoEscolaridadeActual, $ativo: Boolean, $nia: String) {\n    alunos(first: $first, nia: $nia, offset: $offset, search: $search, sexo: $sexo, distritoId: $distritoId, escolaId: $escolaId, escolaridadeActual: $escolaridadeActual, ativo: $ativo, orderBy: [\"individual__last_name\"]) {\n      totalCount\n      edges { node {\n        id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia\n        escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo\n        distrito { id uuid name } localidade { id name }\n        escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n        individual { id uuid }\n      } }\n    }\n  }\n": types.AlunoListDocument,
    "\n  query AlunoDetail($id: ID!) {\n    aluno(id: $id) {\n      id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia\n      escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo\n      distrito { id uuid name } localidade { id name }\n      escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n      individual { id uuid }\n    }\n  }\n": types.AlunoDetailDocument,
    "\n  query ModuloEducacionalDetail($id: ID!) {\n    moduloEducacional(id: $id) {\n      id uuid nome idade sexo anoRegisto nomeEncarregado idMembroCrianca idDaCrianca dataNascimento escolaridadeActual\n      dadosEscolaresCorrectos informacoesLocalizacao observacoes\n      aluno { id firstName lastName distrito { id name } }\n      escola { id nome distrito { id name } } escolaActual { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n      disciplinas { disciplina { id nome nivel } tipo numeroDeFaltas trimestre }\n    }\n  }\n": types.ModuloEducacionalDetailDocument,
    "\n  mutation CreateAluno($input: CreateAlunoMutationInput!) { createAluno(input: $input) { clientMutationId internalId } }\n": types.CreateAlunoDocument,
    "\n  mutation UpdateAluno($input: UpdateAlunoMutationInput!) { updateAluno(input: $input) { clientMutationId internalId } }\n": types.UpdateAlunoDocument,
    "\n  mutation DeleteAluno($input: DeleteAlunoMutationInput!) { deleteAluno(input: $input) { clientMutationId internalId } }\n": types.DeleteAlunoDocument,
    "\n  mutation CreateModuloEducacional($input: CreateModuloEducacionalMutationInput!) { createModuloEducacional(input: $input) { clientMutationId internalId } }\n": types.CreateModuloEducacionalDocument,
    "\n  mutation UpdateModuloEducacional($input: UpdateModuloEducacionalMutationInput!) { updateModuloEducacional(input: $input) { clientMutationId internalId } }\n": types.UpdateModuloEducacionalDocument,
    "\n  mutation DeleteModuloEducacional($input: DeleteModuloEducacionalMutationInput!) { deleteModuloEducacional(input: $input) { clientMutationId internalId } }\n": types.DeleteModuloEducacionalDocument,
    "\n  mutation ChangeIndividualGroup($input: ChangeIndividualGroupMutationInput!) {\n    changeIndividualGroup(input: $input) { clientMutationId internalId }\n  }\n": types.ChangeIndividualGroupDocument,
    "\n  query IndividualHousehold($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges { node { groupindividuals { edges { node { role group { code jsonExt location { uuid name type parent { uuid name type } } head { firstName lastName } } } } } } }\n    }\n  }\n": types.IndividualHouseholdDocument,
    "\n  query ReferralTypesCatalog {\n    tiposEncaminhamento(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": types.ReferralTypesCatalogDocument,
    "\n  mutation CreateTipoEncaminhamentoCat($input: CreateTipoEncaminhamentoMutationInput!) {\n    createTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTipoEncaminhamentoCatDocument,
    "\n  mutation UpdateTipoEncaminhamentoCat($input: UpdateTipoEncaminhamentoMutationInput!) {\n    updateTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTipoEncaminhamentoCatDocument,
    "\n  mutation DeleteTipoEncaminhamentoCat($input: DeleteTipoEncaminhamentoMutationInput!) {\n    deleteTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTipoEncaminhamentoCatDocument,
    "\n  query TicketFlagsCatalog {\n    ticketFlags(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": types.TicketFlagsCatalogDocument,
    "\n  mutation CreateTicketFlagCat($input: CreateTicketFlagMutationInput!) {\n    createTicketFlag(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketFlagCatDocument,
    "\n  mutation UpdateTicketFlagCat($input: UpdateTicketFlagMutationInput!) {\n    updateTicketFlag(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketFlagCatDocument,
    "\n  mutation DeleteTicketFlagCat($input: DeleteTicketFlagMutationInput!) {\n    deleteTicketFlag(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketFlagCatDocument,
    "\n  query TicketCategoriesCatalog {\n    ticketCategories(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao parent { id } } }\n    }\n  }\n": types.TicketCategoriesCatalogDocument,
    "\n  mutation CreateTicketCategoryCat($input: CreateTicketCategoryMutationInput!) {\n    createTicketCategory(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketCategoryCatDocument,
    "\n  mutation UpdateTicketCategoryCat($input: UpdateTicketCategoryMutationInput!) {\n    updateTicketCategory(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketCategoryCatDocument,
    "\n  mutation DeleteTicketCategoryCat($input: DeleteTicketCategoryMutationInput!) {\n    deleteTicketCategory(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketCategoryCatDocument,
    "\n  query TicketChannelsCatalog {\n    ticketChannels(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": types.TicketChannelsCatalogDocument,
    "\n  mutation CreateTicketChannelCat($input: CreateTicketChannelMutationInput!) {\n    createTicketChannel(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketChannelCatDocument,
    "\n  mutation UpdateTicketChannelCat($input: UpdateTicketChannelMutationInput!) {\n    updateTicketChannel(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketChannelCatDocument,
    "\n  mutation DeleteTicketChannelCat($input: DeleteTicketChannelMutationInput!) {\n    deleteTicketChannel(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketChannelCatDocument,
    "\n  query TicketPrioritiesCatalog {\n    ticketPriorities(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo ordem } }\n    }\n  }\n": types.TicketPrioritiesCatalogDocument,
    "\n  mutation CreateTicketPriorityCat($input: CreateTicketPriorityMutationInput!) {\n    createTicketPriority(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketPriorityCatDocument,
    "\n  mutation UpdateTicketPriorityCat($input: UpdateTicketPriorityMutationInput!) {\n    updateTicketPriority(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketPriorityCatDocument,
    "\n  mutation DeleteTicketPriorityCat($input: DeleteTicketPriorityMutationInput!) {\n    deleteTicketPriority(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketPriorityCatDocument,
    "\n  query PepModulesCatalog {\n    modulosPep(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao ordem duracaoSemanas } }\n    }\n  }\n": types.PepModulesCatalogDocument,
    "\n  mutation CreateModuloPepCat($input: CreateModuloPEPMutationInput!) {\n    createModuloPep(input: $input) { clientMutationId internalId }\n  }\n": types.CreateModuloPepCatDocument,
    "\n  mutation UpdateModuloPepCat($input: UpdateModuloPEPMutationInput!) {\n    updateModuloPep(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateModuloPepCatDocument,
    "\n  mutation DeleteModuloPepCat($input: DeleteModuloPEPMutationInput!) {\n    deleteModuloPep(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteModuloPepCatDocument,
    "\n  query TicketInvolvedPartiesCatalog {\n    ticketInvolvedParties(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n": types.TicketInvolvedPartiesCatalogDocument,
    "\n  mutation CreateTicketInvolvedPartyCat($input: CreateTicketInvolvedPartyMutationInput!) {\n    createTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketInvolvedPartyCatDocument,
    "\n  mutation UpdateTicketInvolvedPartyCat($input: UpdateTicketInvolvedPartyMutationInput!) {\n    updateTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketInvolvedPartyCatDocument,
    "\n  mutation DeleteTicketInvolvedPartyCat($input: DeleteTicketInvolvedPartyMutationInput!) {\n    deleteTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketInvolvedPartyCatDocument,
    "\n  query TicketAttachmentTypesCatalog {\n    ticketAttachmentType(first: 100) { edges { node { id ticketAttachmentType ticketGeneralType isAutogenerated validityTo } } }\n  }\n": types.TicketAttachmentTypesCatalogDocument,
    "\n  mutation CreateTicketAttachmentTypeCat($input: CreateTicketAttachmentTypeMutationInput!) {\n    createTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n": types.CreateTicketAttachmentTypeCatDocument,
    "\n  mutation UpdateTicketAttachmentTypeCat($input: UpdateTicketAttachmentTypeMutationInput!) {\n    updateTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateTicketAttachmentTypeCatDocument,
    "\n  mutation DeleteTicketAttachmentTypeCat($input: DeleteTicketAttachmentTypeMutationInput!) {\n    deleteTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteTicketAttachmentTypeCatDocument,
    "\n  query SettingsContracts {\n    contract(first: 100, orderBy: [\"-dateCreated\"], isDeleted: false) {\n      edges { node { id code state amountDue amountNotified paymentReference dateValidFrom dateValidTo datePaymentDue amendment policyHolder { id code tradeName } } }\n    }\n  }\n": types.SettingsContractsDocument,
    "\n  query PolicyHolders {\n    policyHolder(first: 100, isDeleted: false, orderBy: [\"code\"]) { edges { node { id code tradeName } } }\n  }\n": types.PolicyHoldersDocument,
    "\n  mutation CreateContractSet($input: CreateContractMutationInput!) { createContract(input: $input) { clientMutationId internalId } }\n": types.CreateContractSetDocument,
    "\n  mutation UpdateContractSet($input: UpdateContractMutationInput!) { updateContract(input: $input) { clientMutationId internalId } }\n": types.UpdateContractSetDocument,
    "\n  mutation DeleteContractSet($input: DeleteContractMutationInput!) { deleteContract(input: $input) { clientMutationId internalId } }\n": types.DeleteContractSetDocument,
    "\n  mutation SubmitContractSet($input: SubmitContractMutationInput!) { submitContract(input: $input) { clientMutationId internalId } }\n": types.SubmitContractSetDocument,
    "\n  mutation ApproveContractSet($input: ApproveContractMutationInput!) { approveContract(input: $input) { clientMutationId internalId } }\n": types.ApproveContractSetDocument,
    "\n  mutation CounterContractSet($input: CounterContractMutationInput!) { counterContract(input: $input) { clientMutationId internalId } }\n": types.CounterContractSetDocument,
    "\n  query SettingsSubjects {\n    disciplinas(first: 100, orderBy: [\"nome\"]) {\n      edges { node { id uuid nome nivel ativo quantidadeFaltasAceitaveis } }\n    }\n  }\n": types.SettingsSubjectsDocument,
    "\n  query SettingsGrades {\n    classes(first: 100, orderBy: [\"ordem\"]) {\n      edges {\n        node {\n          id uuid codigo nome nivel ordem ativo\n          disciplinasAssociadas(first: 100) { edges { node { id quantidadeFaltasAceitaveis disciplina { id nome } } } }\n        }\n      }\n    }\n  }\n": types.SettingsGradesDocument,
    "\n  query SettingsCoordinations {\n    coordenacoesDistritais(first: 100) {\n      edges {\n        node {\n          id uuid ativo observacoes\n          distrito { id uuid name }\n          coordenador { id username }\n          tecnicoAdministrativo { id username }\n          tecnicosOperacionais { id tecnico { id username } }\n        }\n      }\n    }\n  }\n": types.SettingsCoordinationsDocument,
    "\n  mutation CreateDisciplinaSet($input: CreateDisciplinaMutationInput!) {\n    createDisciplina(input: $input) { clientMutationId internalId }\n  }\n": types.CreateDisciplinaSetDocument,
    "\n  mutation CreateClasseSet($input: CreateClasseMutationInput!) {\n    createClasse(input: $input) { clientMutationId internalId }\n  }\n": types.CreateClasseSetDocument,
    "\n  mutation CreateCoordenacaoDistritalSet($input: CreateCoordenacaoDistritalMutationInput!) {\n    createCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n": types.CreateCoordenacaoDistritalSetDocument,
    "\n  mutation UpdateDisciplinaSet($input: UpdateDisciplinaMutationInput!) {\n    updateDisciplina(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateDisciplinaSetDocument,
    "\n  mutation UpdateClasseSet($input: UpdateClasseMutationInput!) {\n    updateClasse(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateClasseSetDocument,
    "\n  mutation UpdateCoordenacaoDistritalSet($input: UpdateCoordenacaoDistritalMutationInput!) {\n    updateCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n": types.UpdateCoordenacaoDistritalSetDocument,
    "\n  mutation DeleteDisciplinaSet($input: DeleteDisciplinaMutationInput!) {\n    deleteDisciplina(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteDisciplinaSetDocument,
    "\n  mutation DeleteClasseSet($input: DeleteClasseMutationInput!) {\n    deleteClasse(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteClasseSetDocument,
    "\n  mutation DeleteCoordenacaoDistritalSet($input: DeleteCoordenacaoDistritalMutationInput!) {\n    deleteCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n": types.DeleteCoordenacaoDistritalSetDocument,
    "\n  query SettingsSchools($first: Int, $offset: Int) {\n    escolas(first: $first, offset: $offset, orderBy: [\"nome\"]) {\n      totalCount\n      edges { node { id uuid nome codigo nivel ativo distrito { id uuid name } localidade { id uuid name } } }\n    }\n  }\n": types.SettingsSchoolsDocument,
    "\n  mutation CreateEscolaSet($input: CreateEscolaMutationInput!) { createEscola(input: $input) { clientMutationId internalId } }\n": types.CreateEscolaSetDocument,
    "\n  mutation UpdateEscolaSet($input: UpdateEscolaMutationInput!) { updateEscola(input: $input) { clientMutationId internalId } }\n": types.UpdateEscolaSetDocument,
    "\n  mutation DeleteEscolaSet($input: DeleteEscolaMutationInput!) { deleteEscola(input: $input) { clientMutationId internalId } }\n": types.DeleteEscolaSetDocument,
    "\n  query EtlServices { etlServicesByServiceName { etlServices { nameOfService } } }\n": types.EtlServicesDocument,
    "\n  mutation RunEtl($input: ETLServiceMutationInput!) { etlServiceMutation(input: $input) { clientMutationId internalId } }\n": types.RunEtlDocument,
    "\n  query SettingsLocations($type: String, $parentUuid: String, $first: Int, $offset: Int) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"code\"], first: $first, offset: $offset) {\n      pageInfo { hasNextPage }\n      edges { node { id uuid code name type malePopulation femalePopulation otherPopulation families parent { id uuid code name } } }\n    }\n  }\n": types.SettingsLocationsDocument,
    "\n  mutation CreateLocationSet($input: CreateLocationMutationInput!) { createLocation(input: $input) { clientMutationId internalId } }\n": types.CreateLocationSetDocument,
    "\n  mutation UpdateLocationSet($input: UpdateLocationMutationInput!) { updateLocation(input: $input) { clientMutationId internalId } }\n": types.UpdateLocationSetDocument,
    "\n  mutation DeleteLocationSet($input: DeleteLocationMutationInput!) { deleteLocation(input: $input) { clientMutationId internalId } }\n": types.DeleteLocationSetDocument,
    "\n  query OpenSearchDashboards {\n    opensearchDashboard(first: 100, orderBy: [\"name\"]) {\n      edges { node { id uuid name url synchDisabled dateUpdated } }\n    }\n  }\n": types.OpenSearchDashboardsDocument,
    "\n  mutation UpdateDashboardSet($input: UpdateOpenSearchDashboardMutationInput!) { updateDashboard(input: $input) { clientMutationId internalId } }\n": types.UpdateDashboardSetDocument,
    "\n  query SettingsPaymentPoints {\n    paymentPoint(isDeleted: false, first: 100, orderBy: [\"name\"]) {\n      edges { node { id uuid name location { id uuid name type parent { id uuid name } } ppm { id username } } }\n    }\n  }\n": types.SettingsPaymentPointsDocument,
    "\n  query SettingsPaymentPlans {\n    paymentPlan(isDeleted: false, first: 100, orderBy: [\"code\"]) {\n      edges { node { id code name calculation benefitPlanId benefitPlanTypeName periodicity dateValidFrom dateValidTo jsonExt } }\n    }\n  }\n": types.SettingsPaymentPlansDocument,
    "\n  query CalculationRules {\n    calculationRules { calculationRules { uuid calculationClassName description status } }\n  }\n": types.CalculationRulesDocument,
    "\n  mutation CreatePaymentPointSet($input: CreatePaymentPointMutationInput!) { createPaymentPoint(input: $input) { clientMutationId internalId } }\n": types.CreatePaymentPointSetDocument,
    "\n  mutation UpdatePaymentPointSet($input: UpdatePaymentPointMutationInput!) { updatePaymentPoint(input: $input) { clientMutationId internalId } }\n": types.UpdatePaymentPointSetDocument,
    "\n  mutation DeletePaymentPointSet($input: DeletePaymentPointMutationInput!) { deletePaymentPoint(input: $input) { clientMutationId internalId } }\n": types.DeletePaymentPointSetDocument,
    "\n  mutation CreatePaymentPlanSet($input: CreatePaymentPlanMutationInput!) { createPaymentPlan(input: $input) { clientMutationId internalId } }\n": types.CreatePaymentPlanSetDocument,
    "\n  mutation UpdatePaymentPlanSet($input: UpdatePaymentPlanMutationInput!) { updatePaymentPlan(input: $input) { clientMutationId internalId } }\n": types.UpdatePaymentPlanSetDocument,
    "\n  mutation DeletePaymentPlanSet($input: DeletePaymentPlanMutationInput!) { deletePaymentPlan(input: $input) { clientMutationId internalId } }\n": types.DeletePaymentPlanSetDocument,
    "\n  query SettingsTaskGroups {\n    taskGroup(isDeleted: false, first: 100, orderBy: [\"code\"]) {\n      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username } } } } } }\n    }\n  }\n": types.SettingsTaskGroupsDocument,
    "\n  mutation CreateTaskGroupSet($input: CreateTaskGroupMutationInput!) { createTaskGroup(input: $input) { clientMutationId internalId } }\n": types.CreateTaskGroupSetDocument,
    "\n  mutation UpdateTaskGroupSet($input: UpdateTaskGroupMutationInput!) { updateTaskGroup(input: $input) { clientMutationId internalId } }\n": types.UpdateTaskGroupSetDocument,
    "\n  mutation DeleteTaskGroupSet($input: DeleteTaskGroupMutationInput!) { deleteTaskGroup(input: $input) { clientMutationId internalId } }\n": types.DeleteTaskGroupSetDocument,
    "\n  query TaskGroupDetail($id: ID!) {\n    taskGroup(id: $id, first: 1) {\n      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username iUser { otherNames lastName email } } } } } } }\n    }\n  }\n": types.TaskGroupDetailDocument,
    "\n  query UserPick($str: String) {\n    users(str: $str, first: 20, orderBy: [\"iUser__last_name\"]) {\n      edges { node { id username iUser { otherNames lastName email } } }\n    }\n  }\n": types.UserPickDocument,
    "\n  query TaskList($first: Int, $offset: Int, $status: TaskStatus, $source: String, $entityIds: [UUID], $search: String) {\n    task(first: $first, offset: $offset, status: $status, source: $source, entityIds: $entityIds, entityString_Icontains: $search, isDeleted: false, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          source\n          entityId\n          entityString\n          status\n          businessEvent\n          businessStatus\n          businessData\n          dateCreated\n          userCreated { username }\n          taskGroup { id uuid code }\n        }\n      }\n    }\n  }\n": types.TaskListDocument,
    "\n  mutation ResolveTask($input: ResolveTaskMutationInput!) {\n    resolveTask(input: $input) { clientMutationId internalId }\n  }\n": types.ResolveTaskDocument,
    "\n  query TaskDetail($id: ID!) {\n    task(id: $id, first: 1) {\n      edges { node { id uuid source entityId entityString status businessEvent businessStatus businessData dateCreated dateUpdated userCreated { username } taskGroup { id uuid code } } }\n    }\n  }\n": types.TaskDetailDocument,
    "\n  query InvoiceList($first: Int, $offset: Int, $code: String, $status: InvoiceStatus) {\n    invoice(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: [\"-dateInvoice\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          codeExt\n          dateInvoice\n          dateDue\n          datePayed\n          amountTotal\n          currencyCode\n          status\n          subjectTypeName\n          subject\n          thirdpartyTypeName\n          thirdparty\n          paymentReference\n        }\n      }\n    }\n  }\n": types.InvoiceListDocument,
    "\n  query BillList($first: Int, $offset: Int, $code: String, $status: BillStatus) {\n    bill(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: [\"-dateBill\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          codeExt\n          dateBill\n          dateDue\n          datePayed\n          amountTotal\n          currencyCode\n          status\n          subjectTypeName\n          subject\n          thirdpartyTypeName\n          thirdparty\n          paymentReference\n        }\n      }\n    }\n  }\n": types.BillListDocument,
    "\n  mutation CreateInvoicePayment($input: CreateInvoicePaymentMutationInput!) { createInvoicePayment(input: $input) { clientMutationId internalId } }\n": types.CreateInvoicePaymentDocument,
    "\n  mutation CreateBillPayment($input: CreateBillPaymentMutationInput!) { createBillPayment(input: $input) { clientMutationId internalId } }\n": types.CreateBillPaymentDocument,
    "\n  query BillDetail($id: ID!) {\n    bill(id: $id, first: 1) {\n      edges { node {\n        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal\n        dateBill dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty\n        dateCreated dateUpdated userCreated { username } userUpdated { username }\n        lineItemsBill(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }\n        paymentsBill(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }\n      } }\n    }\n  }\n": types.BillDetailDocument,
    "\n  query InvoiceDetail($id: ID!) {\n    invoice(id: $id, first: 1) {\n      edges { node {\n        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal\n        dateInvoice dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty\n        dateCreated dateUpdated userCreated { username } userUpdated { username }\n        lineItems(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }\n        payments(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }\n      } }\n    }\n  }\n": types.InvoiceDetailDocument,
    "\n  mutation DeleteBill($input: DeleteBillMutationInput!) { deleteBill(input: $input) { clientMutationId internalId } }\n": types.DeleteBillDocument,
    "\n  mutation DeleteInvoice($input: DeleteInvoiceMutationInput!) { deleteInvoice(input: $input) { clientMutationId internalId } }\n": types.DeleteInvoiceDocument,
    "\n  query PaymentInvoicesBySubject($subject: UUID!) {\n    paymentInvoice(subjectIds: [$subject], first: 100, isDeleted: false, orderBy: [\"-datePayment\"]) {\n      edges { node { id codeTp codeExt codeReceipt label reconciliationStatus fees amountReceived datePayment paymentOrigin payerRef payerName } }\n    }\n  }\n": types.PaymentInvoicesBySubjectDocument,
    "\n  query GlobalSearch($term: String!, $first: Int) {\n    globalSearch(term: $term, first: $first) {\n      type\n      id\n      uuid\n      label\n      sublabel\n    }\n  }\n": types.GlobalSearchDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MutationLogStatus($clientMutationId: String!) {\n    mutationLogs(clientMutationId: $clientMutationId) {\n      edges {\n        node {\n          id\n          status\n          error\n          clientMutationId\n          clientMutationLabel\n          jsonExt\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').MutationLogStatusDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n      mutation TestDelete($input: DeleteIndividualMutationInput!) {\n        deleteIndividual(input: $input) {\n          clientMutationId\n        }\n      }\n    "): typeof import('./graphql').TestDeleteDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RefreshSession {\n    refreshToken {\n      refreshExpiresIn\n    }\n  }\n"): typeof import('./graphql').RefreshSessionDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CsrfToken {\n    getCsrfToken {\n      csrfToken\n    }\n  }\n"): typeof import('./graphql').CsrfTokenDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Login($username: String!, $password: String!) {\n    tokenAuth(username: $username, password: $password) {\n      refreshExpiresIn\n    }\n  }\n"): typeof import('./graphql').LoginDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Logout {\n    deleteTokenCookie {\n      deleted\n    }\n    deleteRefreshTokenCookie {\n      deleted\n    }\n  }\n"): typeof import('./graphql').LogoutDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RequestPasswordReset($input: ResetPasswordMutationInput!) {\n    resetPassword(input: $input) {\n      success\n      error\n    }\n  }\n"): typeof import('./graphql').RequestPasswordResetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetNewPassword($input: SetPasswordMutationInput!) {\n    setPassword(input: $input) {\n      success\n      error\n    }\n  }\n"): typeof import('./graphql').SetNewPasswordDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BenefitPlanList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $type: BenefitPlanType\n    $validFromGte: DateTime\n    $validFromLte: DateTime\n    $validFromGt: DateTime\n    $validToGte: DateTime\n    $validToLte: DateTime\n    $validToLt: DateTime\n  ) {\n    benefitPlan(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      search: $search\n      type: $type\n      dateValidFrom_Gte: $validFromGte\n      dateValidFrom_Lte: $validFromLte\n      dateValidFrom_Gt: $validFromGt\n      dateValidTo_Gte: $validToGte\n      dateValidTo_Lte: $validToLte\n      dateValidTo_Lt: $validToLt\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n          dateValidFrom\n          dateValidTo\n          maxBeneficiaries\n          institution\n          beneficiarySet(status: ACTIVE, isDeleted: false) {\n            totalCount\n          }\n          groupbeneficiarySet(status: ACTIVE, isDeleted: false) {\n            totalCount\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').BenefitPlanListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BenefitPlanCounts($now: DateTime) {\n    active: benefitPlan(dateValidFrom_Lte: $now, dateValidTo_Gte: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    upcoming: benefitPlan(dateValidFrom_Gt: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    ended: benefitPlan(dateValidTo_Lt: $now, isDeleted: false, first: 1) {\n      totalCount\n    }\n    all: benefitPlan(isDeleted: false, first: 1) {\n      totalCount\n    }\n  }\n"): typeof import('./graphql').BenefitPlanCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BenefitPlanDetail($id: ID!) {\n    benefitPlan(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n          dateValidFrom\n          dateValidTo\n          maxBeneficiaries\n          ceilingPerBeneficiary\n          institution\n          description\n          dateCreated\n          dateUpdated\n          hasPaymentPlans\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').BenefitPlanDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupBeneficiaryCounts($plan: ID!) {\n    all: groupBeneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }\n    potential: groupBeneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }\n    active: groupBeneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }\n    graduated: groupBeneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }\n    suspended: groupBeneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }\n  }\n"): typeof import('./graphql').GroupBeneficiaryCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualBeneficiaryCounts($plan: ID!) {\n    all: beneficiary(benefitPlan_Id: $plan, isDeleted: false, first: 1) { totalCount }\n    potential: beneficiary(benefitPlan_Id: $plan, status: POTENTIAL, isDeleted: false, first: 1) { totalCount }\n    active: beneficiary(benefitPlan_Id: $plan, status: ACTIVE, isDeleted: false, first: 1) { totalCount }\n    graduated: beneficiary(benefitPlan_Id: $plan, status: GRADUATED, isDeleted: false, first: 1) { totalCount }\n    suspended: beneficiary(benefitPlan_Id: $plan, status: SUSPENDED, isDeleted: false, first: 1) { totalCount }\n  }\n"): typeof import('./graphql').IndividualBeneficiaryCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupBeneficiaryList(\n    $plan: ID!\n    $first: Int\n    $offset: Int\n    $status: GroupBeneficiaryStatus\n    $code: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n  ) {\n    groupBeneficiary(\n      benefitPlan_Id: $plan\n      first: $first\n      offset: $offset\n      status: $status\n      group_Code_Icontains: $code\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isDeleted: false\n      orderBy: [\"group__code\"]\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          status\n          dateValidFrom\n          group {\n            id\n            uuid\n            code\n            location {\n              id\n              name\n              type\n              parent {\n                id\n                name\n                type\n              }\n            }\n            head {\n              id\n              uuid\n              firstName\n              lastName\n              dob\n              sexo\n              vulgo\n              numDocId\n              jsonExt\n            }\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupBeneficiaryListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualBeneficiaryList(\n    $plan: ID!\n    $first: Int\n    $offset: Int\n    $status: BeneficiaryStatus\n    $lastName: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n  ) {\n    beneficiary(\n      benefitPlan_Id: $plan\n      first: $first\n      offset: $offset\n      status: $status\n      individual_LastName_Icontains: $lastName\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isDeleted: false\n      orderBy: [\"individual__last_name\"]\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          status\n          dateValidFrom\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            distrito\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').IndividualBeneficiaryListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BenefitPlanHistory($id: ID!) {\n    benefitPlanHistory(id: $id, orderBy: [\"-version\"], first: 50) {\n      edges {\n        node {\n          id\n          version\n          name\n          maxBeneficiaries\n          dateValidFrom\n          dateValidTo\n          dateUpdated\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').BenefitPlanHistoryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBenefitPlan($input: CreateBenefitPlanMutationInput!) {\n    createBenefitPlan(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateBenefitPlanDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BenefitPlanByMutation($clientMutationId: String!) {\n    benefitPlan(clientMutationId: $clientMutationId, first: 1) { edges { node { id } } }\n  }\n"): typeof import('./graphql').BenefitPlanByMutationDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BenefitPlanCode($code: String!) {\n    benefitPlan(code: $code, isDeleted: false, first: 1) { totalCount }\n  }\n"): typeof import('./graphql').BenefitPlanCodeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBeneficiary($input: CreateBeneficiaryMutationInput!) { createBeneficiary(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateBeneficiaryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateBeneficiary($input: UpdateBeneficiaryMutationInput!) { updateBeneficiary(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateBeneficiaryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateGroupBeneficiary($input: CreateGroupBeneficiaryMutationInput!) { createGroupBeneficiary(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateGroupBeneficiaryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateGroupBeneficiary($input: UpdateGroupBeneficiaryMutationInput!) { updateGroupBeneficiary(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateGroupBeneficiaryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateBenefitPlan($input: UpdateBenefitPlanMutationInput!) { updateBenefitPlan(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateBenefitPlanDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteBenefitPlan($input: DeleteBenefitPlanMutationInput!) { deleteBenefitPlan(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteBenefitPlanDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CloseBenefitPlan($input: CloseBenefitPlanMutationInput!) { closeBenefitPlan(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CloseBenefitPlanDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BeneficiaryExport($plan: ID!, $status: BeneficiaryStatus, $lastName: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {\n    beneficiaryExport(benefitPlan_Id: $plan, status: $status, individual_LastName_Icontains: $lastName, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)\n  }\n"): typeof import('./graphql').BeneficiaryExportDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupBeneficiaryExport($plan: ID!, $status: GroupBeneficiaryStatus, $code: String, $parentLocation: String, $parentLocationLevel: Int, $fields: [String], $fieldsColumns: GenericScalar) {\n    groupBeneficiaryExport(benefitPlan_Id: $plan, status: $status, group_Code_Icontains: $code, parentLocation: $parentLocation, parentLocationLevel: $parentLocationLevel, isDeleted: false, fields: $fields, fieldsColumns: $fieldsColumns)\n  }\n"): typeof import('./graphql').GroupBeneficiaryExportDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Locations($type: String, $parentUuid: String) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"name\"]) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').LocationsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketLookups {\n    ticketPriorities(ativo: true, orderBy: [\"ordem\"]) {\n      edges { node { id uuid codigo nome ordem } }\n    }\n    ticketCategories(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome parent { id uuid } } }\n    }\n    ticketChannels(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n    ticketFlags(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n  }\n"): typeof import('./graphql').TicketLookupsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $statusIn: [TicketStatus]\n    $priorityId: ID\n    $categoryId: ID\n    $channelId: ID\n    $flagsId: ID\n    $myQueue: Boolean\n    $involvesChildren: Boolean\n    $isAnonymous: Boolean\n    $functionalAreaId: ID\n    $reporterDistrictId: ID\n    $attendingStaffId: ID\n  ) {\n    tickets(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      search: $search\n      status_In: $statusIn\n      priorityId: $priorityId\n      categoryId: $categoryId\n      channelId: $channelId\n      flagsId: $flagsId\n      myQueue: $myQueue\n      involvesChildren: $involvesChildren\n      isAnonymous: $isAnonymous\n      functionalAreaId: $functionalAreaId\n      reporterDistrictId: $reporterDistrictId\n      attendingStaff_Id: $attendingStaffId\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          title\n          description\n          status\n          dateCreated\n          dueDate\n          isAnonymous\n          reporterName\n          reporterFirstName\n          reporterLastName\n          priority { id uuid codigo nome ordem }\n          category { id uuid nome }\n          channel { id uuid nome }\n          attendingStaff { id username }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').TicketListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketCounts {\n    mine: tickets(myQueue: true, first: 1) { totalCount }\n    received: tickets(status_In: [RECEIVED], first: 1) { totalCount }\n    pending: tickets(status_In: [OPEN, IN_PROGRESS], first: 1) { totalCount }\n    resolved: tickets(status_In: [RESOLVED], first: 1) { totalCount }\n    closed: tickets(status_In: [CLOSED, REJECTED], first: 1) { totalCount }\n  }\n"): typeof import('./graphql').TicketCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketDetail($id: ID!) {\n    tickets(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          code\n          title\n          description\n          status\n          resolutionAgreements\n          dateCreated\n          dateUpdated\n          dateOfIncident\n          dueDate\n          isAnonymous\n          involvesChildren\n          reporterId\n          reporterTypeName\n          reporterName\n          reporterFirstName\n          reporterLastName\n          reporterPhone\n          reporterIdNumber\n          reporterLocality\n          reporterDistrict { id uuid name }\n          reporterNia\n          reporterGender\n          reporterDob\n          reporterOtherContact\n          functionalArea { id name }\n          admittedBy { username }\n          admissionDate\n          rejectionReason\n          resolutionDate\n          resolvedBy { username }\n          involvedParties { edges { node { id nome } } }\n          priority { id uuid codigo nome ordem }\n          category { id uuid nome parent { id nome } }\n          channel { id uuid nome }\n          flags { id uuid nome }\n          attendingStaff { id username }\n          userCreated { username }\n          attachmentsCount\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').TicketDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketByMutation($clientMutationId: String!) {\n    tickets(clientMutationId: $clientMutationId, first: 1) {\n      edges { node { id } }\n    }\n  }\n"): typeof import('./graphql').TicketByMutationDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketComments($ticket: ID!) {\n    comments(ticket_Id: $ticket, orderBy: [\"-dateCreated\"], first: 100) {\n      edges {\n        node {\n          id\n          comment\n          isResolution\n          dateCreated\n          commenterFirstName\n          commenterLastName\n          userCreated { username }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').TicketCommentsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicket($input: CreateTicketMutationInput!) {\n    createTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicket($input: UpdateTicketMutationInput!) {\n    updateTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateComment($input: CreateCommentMutationInput!) {\n    createComment(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateCommentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AdmitTicket($input: AdmitTicketMutationInput!) {\n    admitTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').AdmitTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResolveTicket($input: ResolveTicketMutationInput!) {\n    resolveTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').ResolveTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ReopenTicket($input: ReopenTicketMutationInput!) {\n    reopenTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').ReopenTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RejectTicket($input: RejectTicketMutationInput!) {\n    rejectTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').RejectTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query FunctionalAreas {\n    role(first: 100, isBlocked: false) { edges { node { id uuid name } } }\n  }\n"): typeof import('./graphql').FunctionalAreasDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query InvolvedParties {\n    ticketInvolvedParties(first: 100, ativo: true) { edges { node { id codigo nome } } }\n  }\n"): typeof import('./graphql').InvolvedPartiesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  # ticketAttachments(ticket_Id:) always fails on the server (its resolver reads a \"ticket_id\" argument that does\n  # not exist): read them through the ticket instead.\n  query TicketAttachments($ticket: ID!) {\n    tickets(id: $ticket, first: 1) { edges { node { id attachments(first: 100) {\n      edges { node { id title filename mime date generalType url predefinedType { id ticketAttachmentType } } }\n    } } } }\n  }\n"): typeof import('./graphql').TicketAttachmentsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketAttachmentDocument($ticket: ID!, $id: ID!) {\n    tickets(id: $ticket, first: 1) { edges { node { id attachments(id: $id, first: 1) { edges { node { id filename mime document } } } } } }\n  }\n"): typeof import('./graphql').TicketAttachmentDocumentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketAttachmentTypes {\n    ticketAttachmentType(ticketGeneralType: FILE, first: 50) { edges { node { id ticketAttachmentType validityTo } } }\n  }\n"): typeof import('./graphql').TicketAttachmentTypesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketAttachment($input: CreateTicketAttachmentMutationInput!) {\n    createTicketAttachment(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketAttachmentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketAttachment($input: DeleteTicketAttachmentMutationInput!) {\n    deleteTicketAttachment(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketAttachmentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicket($input: DeleteTicketMutationInput!) {\n    deleteTicket(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query StaffUsers($first: Int, $offset: Int) {\n    users(first: $first, offset: $offset, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { otherNames lastName } } }\n    }\n  }\n"): typeof import('./graphql').StaffUsersDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $hasChild: Boolean\n    $isIdProblem: Boolean\n  ) {\n    group(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      hasChild: $hasChild\n      isIdProblem: $isIdProblem\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupDetail($id: ID!) {\n    group(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          dateCreated\n          dateUpdated\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateGroup($input: CreateGroupMutationInput!) {\n    createGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateGroup($input: UpdateGroupMutationInput!) {\n    updateGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteGroup($input: DeleteGroupMutationInput!) {\n    deleteGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddIndividualToGroup($input: CreateGroupIndividualMutationInput!) {\n    addIndividualToGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').AddIndividualToGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation EditIndividualInGroup($input: UpdateGroupIndividualMutationInput!) {\n    editIndividualInGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').EditIndividualInGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveIndividualFromGroup($input: DeleteGroupIndividualMutationInput!) {\n    removeIndividualFromGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').RemoveIndividualFromGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query HomeSummary {\n    dashboardSummary {\n      individualsCount\n      householdsCount\n      openTicketsCount\n      pendingPayrollsCount\n      monthlyPayments {\n        month\n        count\n        amount\n      }\n    }\n  }\n"): typeof import('./graphql').HomeSummaryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RecentActivity($first: Int) {\n    mutationLogs(first: $first, orderBy: [\"-requestDateTime\"]) {\n      edges {\n        node {\n          id\n          clientMutationLabel\n          requestDateTime\n          status\n          user {\n            username\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').RecentActivityDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Workflows($group: String) { workflow(group: $group) { name group } }\n"): typeof import('./graphql').WorkflowsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualUploadHistory($first: Int, $offset: Int) {\n    individualDataUploadHistory(first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }\n    }\n  }\n"): typeof import('./graphql').IndividualUploadHistoryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BeneficiaryUploadHistory($plan: ID, $first: Int, $offset: Int) {\n    beneficiaryDataUploadHistory(benefitPlan_Id: $plan, first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid workflow dateCreated jsonExt userCreated { username } benefitPlan { id code name } dataUpload { id uuid sourceName sourceType status error dateCreated dateUpdated } } }\n    }\n  }\n"): typeof import('./graphql').BeneficiaryUploadHistoryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $isIdProblem: Boolean\n    $isChild: Boolean\n    $isDeleted: Boolean = false\n  ) {\n    individual(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isIdProblem: $isIdProblem\n      isChild: $isChild\n      isDeleted: $isDeleted\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          distrito\n          location {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').IndividualListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualDetail($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          contactoTelefonico\n          dateCreated\n          dateUpdated\n          version\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n              parent {\n                id\n                uuid\n                name\n                type\n              }\n            }\n          }\n          groupindividuals {\n            edges {\n              node {\n                id\n                role\n                recipientType\n                group {\n                  id\n                  uuid\n                  code\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').IndividualDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualByMutation($clientMutationId: String!) {\n    individual(clientMutationId: $clientMutationId, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').IndividualByMutationDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualHistory($id: ID!, $first: Int) {\n    individualHistory(id: $id, first: $first, orderBy: [\"-version\"]) {\n      edges {\n        node {\n          historyId\n          version\n          dateUpdated\n          firstName\n          lastName\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').IndividualHistoryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupMembers($groupId: ID!) {\n    groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          role\n          recipientType\n          jsonExt\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupMembersDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateIndividual($input: CreateIndividualMutationInput!) {\n    createIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n"): typeof import('./graphql').CreateIndividualDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {\n    updateIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n"): typeof import('./graphql').UpdateIndividualDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {\n    deleteIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n"): typeof import('./graphql').DeleteIndividualDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DuplicateCandidates($lastName: String, $dob: Date) {\n    individual(lastName_Iexact: $lastName, dob: $dob, first: 3, isDeleted: false) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          location {\n            name\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').DuplicateCandidatesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UndoDeleteIndividual($input: UndoDeleteIndividualMutationInput!) { undoDeleteIndividual(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UndoDeleteIndividualDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UploadPlans {\n    benefitPlan(first: 100, isDeleted: false, orderBy: [\"name\"]) { edges { node { id code name } } }\n  }\n"): typeof import('./graphql').UploadPlansDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UploadPayrolls {\n    payroll(first: 100, isDeleted: false, orderBy: [\"-dateCreated\"]) { edges { node { id uuid name status } } }\n  }\n"): typeof import('./graphql').UploadPayrollsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollList(\n    $first: Int\n    $offset: Int\n    $orderBy: [String]\n    $search: String\n    $statusIn: [PayrollStatus]\n    $cycle: ID\n    $plan: ID\n    $method: String\n  ) {\n    payroll(\n      first: $first\n      offset: $offset\n      orderBy: $orderBy\n      name_Icontains: $search\n      status_In: $statusIn\n      paymentCycle_Id: $cycle\n      paymentPlan_Id: $plan\n      paymentMethod: $method\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          name\n          status\n          paymentMethod\n          paymentDate\n          dateCreated\n          benefitPlanNameCode\n          paymentCycle { id code }\n          paymentPlan { id name }\n          bistpSummary { total reconciled rejected pending skippedNib sendFailed }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').PayrollListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollCounts {\n    pending: payroll(status_In: [PENDING_APPROVAL], isDeleted: false, first: 1) { totalCount }\n    approved: payroll(status_In: [APPROVE_FOR_PAYMENT], isDeleted: false, first: 1) { totalCount }\n    reconciled: payroll(status_In: [RECONCILED], isDeleted: false, first: 1) { totalCount }\n    rejected: payroll(status_In: [REJECTED], isDeleted: false, first: 1) { totalCount }\n  }\n"): typeof import('./graphql').PayrollCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollFilterOptions {\n    paymentCycle(first: 100, orderBy: [\"-startDate\"], isDeleted: false) {\n      edges { node { id uuid code startDate endDate } }\n    }\n  }\n"): typeof import('./graphql').PayrollFilterOptionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollDetail($id: ID!) {\n    payroll(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          name\n          status\n          paymentMethod\n          paymentDate\n          dateCreated\n          dateUpdated\n          dateValidFrom\n          dateValidTo\n          benefitPlanNameCode\n          userCreated { username }\n          paymentCycle { id code startDate endDate }\n          paymentPlan { id name code }\n          paymentPoint { id name location { id name } }\n          bistpSummary { total reconciled rejected pending skippedNib sendFailed }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').PayrollDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollSummary($payrollId: String!) {\n    benefitsSummary(payrollId: $payrollId) { totalAmountDue totalAmountReceived }\n  }\n"): typeof import('./graphql').PayrollSummaryDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollBenefits($payroll: UUID!, $first: Int, $offset: Int, $statusIn: [BenefitConsumptionStatus], $lastName: String) {\n    benefitConsumptionByPayroll(payrollUuid: $payroll, first: $first, offset: $offset, status_In: $statusIn, individual_LastName_Icontains: $lastName, isDeleted: false) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          amount\n          status\n          receipt\n          paymentDate\n          jsonExt\n          nia\n          beneficiaryStatus\n          individual { id uuid firstName lastName dob vulgo distrito numDocId nib jsonExt }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').PayrollBenefitsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RejectPayroll($input: RejectPayrollMutationInput!) {\n    rejectPayroll(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').RejectPayrollDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ClosePayroll($input: ClosePayrollMutationInput!) {\n    closePayroll(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').ClosePayrollDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PaymentCycleList($first: Int, $offset: Int, $search: String, $status: PaymentCycleStatus) {\n    paymentCycle(first: $first, offset: $offset, code_Icontains: $search, status: $status, isDeleted: false, orderBy: [\"-startDate\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          startDate\n          endDate\n          status\n          dateCreated\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').PaymentCycleListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PayrollFormOptions($benefitPlanId: String) {\n    paymentPlan(benefitPlanId: $benefitPlanId, isDeleted: false, first: 50) {\n      edges { node { id code name benefitPlanId periodicity } }\n    }\n    paymentPoint(isDeleted: false, first: 100) {\n      edges { node { id name location { id name } } }\n    }\n    paymentCycle(first: 50, orderBy: [\"-startDate\"], isDeleted: false) {\n      edges { node { id code startDate endDate status } }\n    }\n  }\n"): typeof import('./graphql').PayrollFormOptionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePayroll($input: CreatePayrollMutationInput!) {\n    createPayroll(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreatePayrollDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdatePayrollPaymentDate($input: UpdatePayrollPaymentDateMutationInput!) {\n    updatePayrollPaymentDate(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdatePayrollPaymentDateDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MakePaymentForPayroll($input: MakePaymentForPayrollMutationInput!) {\n    makePaymentForPayroll(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').MakePaymentForPayrollDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ReconciliationUploads($payroll: ID, $first: Int, $offset: Int) {\n    csvReconciliationUpload(payroll_Id: $payroll, first: $first, offset: $offset, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges { node { id uuid fileName status error jsonExt dateCreated userCreated { username } } }\n    }\n  }\n"): typeof import('./graphql').ReconciliationUploadsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePaymentCycle($input: CreatePaymentCycleMutationInput!) { createPaymentCycle(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreatePaymentCycleDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdatePaymentCycle($input: UpdatePaymentCycleMutationInput!) { updatePaymentCycle(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdatePaymentCycleDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeletePayroll($input: DeletePayrollMutationInput!) { deletePayroll(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeletePayrollDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PepLookups {\n    modulosPep(ativo: true, orderBy: [\"ordem\"]) {\n      edges { node { id uuid codigo nome ordem } }\n    }\n    tiposEncaminhamento(ativo: true, orderBy: [\"nome\"]) {\n      edges { node { id uuid codigo nome } }\n    }\n  }\n"): typeof import('./graphql').PepLookupsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SessaoList($first: Int, $offset: Int, $codigo: String, $distritoId: ID, $moduloId: ID, $status: SessaoPEPStatus) {\n    sessoesPep(first: $first, offset: $offset, codigoSessao_Icontains: $codigo, distritoId: $distritoId, moduloId: $moduloId, status: $status, orderBy: [\"-dataSessao\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          codigoSessao\n          dataSessao\n          horaSessao\n          zona\n          numeroFamilias\n          temSupervisao\n          status\n          distrito { id name }\n          modulo { id codigo nome }\n          grupoFamilia { id codigo nome }\n          tecnicosFormadores { id username }\n          presencas(first: 1) { totalCount }\n          execucao { id }\n          supervisoes(first: 1) { totalCount }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').SessaoListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SessaoDetail($id: ID!) {\n    sessaoPep(id: $id) {\n      id\n      uuid\n      codigoSessao\n      dataPlanejamento\n      dataSessao\n      horaSessao\n      diaSemana\n      zona\n      numeroFamilias\n      tempoDeslocamento\n      temSupervisao\n      status\n      feedbackDocumentacao\n      observacoes\n      mesModuloAnterior\n      distrito { id uuid name }\n      modulo { id codigo nome }\n      grupoFamilia { id codigo nome numeroFamilias localidade { id name } }\n      coordenadorDistrital { id username }\n      tecnicoSocial { id username }\n      tecnicosFormadores { id username }\n      presencas(first: 100) {\n        totalCount\n        edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { id nome } } }\n      }\n      execucao { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia }\n      supervisoes(first: 20) {\n        edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos } }\n      }\n    }\n  }\n"): typeof import('./graphql').SessaoDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GrupoFamiliarList($first: Int, $offset: Int, $search: String, $distritoId: String, $ativo: Boolean) {\n    gruposFamiliares(first: $first, offset: $offset, nome_Icontains: $search, distritoId: $distritoId, ativo: $ativo, orderBy: [\"codigo\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          codigo\n          nome\n          numeroFamilias\n          ativo\n          distrito { id name }\n          localidade { id name }\n          sessaopepSet(first: 1) { totalCount }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GrupoFamiliarListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query EncaminhamentoList($first: Int, $offset: Int, $search: String, $status: EncaminhamentoSessaoStatus) {\n    encaminhamentosSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, status: $status, orderBy: [\"-dataEncaminhamento\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          codigoEncaminhamento\n          nomeFamilia\n          familiaId\n          descricao\n          status\n          dataEncaminhamento\n          dataConclusao\n          tipoEncaminhamento { id nome }\n          tecnicoResponsavel { id username }\n          observacoes\n          sessao { id codigoSessao }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').EncaminhamentoListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RelatoriosDistritais($first: Int, $offset: Int, $ano: Int) {\n    relatoriosDistritais(first: $first, offset: $offset, ano: $ano, orderBy: [\"-periodoInicio\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          periodo\n          ano\n          periodoInicio\n          periodoFim\n          numeroSessoesConduzidas\n          numeroSessoesEsperadas\n          numeroFamiliasPresentes\n          numeroFamiliasEsperadas\n          percentualSessoes\n          percentualFamilias\n          numeroLocalidadesAtendidas\n          numeroFamiliasAtendidas\n          numeroTecnicosFormadores\n          numeroFamiliasMigraram\n          numeroSessoesPerdidas\n          observacoes\n          dadosTecnicos\n          dadosEncaminhamentos\n          distrito { id uuid name }\n          coordenadorDistrital { id username }\n          tecnicoAdministrativo { id username }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').RelatoriosDistritaisDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Roteiros($first: Int, $offset: Int) {\n    roteirosReuniaoBimestral(first: $first, offset: $offset, orderBy: [\"-dataReuniao\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          dataReuniao\n          horario\n          principaisDesafios\n          oportunidadesMelhoria\n          apreciacaoRelatorios\n          planoAcao\n          proximaReuniao\n          dataProximaReuniao\n          participantes\n          participantesManuais\n          resumoDaAgenda\n          coordenadorNacional { id username }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').RoteirosDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RelatoriosSupervisao($first: Int, $offset: Int, $ano: Int) {\n    relatoriosSupervisaoBimestral(first: $first, offset: $offset, ano: $ano, orderBy: [\"-ano\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          periodo\n          ano\n          numeroSessoes\n          numeroTecnicosFormadores\n          observacoes\n          supervisores\n          avaliacoesTecnicos\n          sessoesPep\n          modulosDificuldade\n          distrito { id uuid name }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').RelatoriosSupervisaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PepUsers($first: Int, $offset: Int) {\n    users(first: $first, offset: $offset, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { otherNames lastName } } }\n    }\n  }\n"): typeof import('./graphql').PepUsersDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateSessaoPep($input: CreateSessaoPEPMutationInput!) {\n    createSessaoPep(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateSessaoPepDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePresencaSessao($input: CreatePresencaSessaoMutationInput!) {\n    createPresencaSessao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreatePresencaSessaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RegistrarPresencasBatch($input: RegistrarPresencasBatchMutationInput!) {\n    registrarPresencasBatch(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').RegistrarPresencasBatchDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateExecucaoSessao($input: CreateExecucaoSessaoMutationInput!) {\n    createExecucaoSessao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateExecucaoSessaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateSupervisaoSessao($input: CreateSupervisaoSessaoMutationInput!) {\n    createSupervisaoSessao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateSupervisaoSessaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateEncaminhamento($input: CreateEncaminhamentoMutationInput!) {\n    createEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateEncaminhamentoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateEncaminhamento($input: UpdateEncaminhamentoMutationInput!) {\n    updateEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateEncaminhamentoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateRelatorioDistrital($input: CreateRelatorioDistritalMutationInput!) {\n    createRelatorioDistrital(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateRelatorioDistritalDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateRelatorioDistrital($input: UpdateRelatorioDistritalMutationInput!) {\n    updateRelatorioDistrital(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateRelatorioDistritalDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateRelatorioSupervisao($input: CreateRelatorioSupervisaoMutationInput!) {\n    createRelatorioSupervisao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateRelatorioSupervisaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateRelatorioSupervisao($input: UpdateRelatorioSupervisaoMutationInput!) {\n    updateRelatorioSupervisao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateRelatorioSupervisaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateRoteiroReuniao($input: CreateRoteiroReuniaoMutationInput!) {\n    createRoteiroReuniao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateRoteiroReuniaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateRoteiroReuniao($input: UpdateRoteiroReuniaoMutationInput!) {\n    updateRoteiroReuniao(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateRoteiroReuniaoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateGrupoFamiliar($input: CreateGrupoFamiliarMutationInput!) { createGrupoFamiliar(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateGrupoFamiliarDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateGrupoFamiliar($input: UpdateGrupoFamiliarMutationInput!) { updateGrupoFamiliar(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateGrupoFamiliarDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteGrupoFamiliar($input: DeleteGrupoFamiliarMutationInput!) { deleteGrupoFamiliar(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteGrupoFamiliarDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateSessaoPep($input: UpdateSessaoPEPMutationInput!) { updateSessaoPep(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateSessaoPepDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteSessaoPep($input: DeleteSessaoPEPMutationInput!) { deleteSessaoPep(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteSessaoPepDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PresencasList($first: Int, $offset: Int, $search: String, $estado: PresencaSessaoEstado) {\n    presencasSessao(first: $first, offset: $offset, nomeFamilia_Icontains: $search, estado: $estado) {\n      totalCount\n      edges { node { id familiaId nomeFamilia estado codigoEncaminhamento observacoes tipoEncaminhamento { nome } sessao { id codigoSessao dataSessao distrito { name } } } }\n    }\n  }\n"): typeof import('./graphql').PresencasListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ExecucoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {\n    execucoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: [\"-dataExecucao\"]) {\n      totalCount\n      edges { node { id dataExecucao numeroCuidadores necessitaEncaminhamento observacoes formador { username } localidade { name } supervisor { username } praticasPositivas outrasPraticasPositivas desafiosTransmissao outrosDesafios autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao avaliacaoMetodologia sessao { id codigoSessao distrito { name } } } }\n    }\n  }\n"): typeof import('./graphql').ExecucoesListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SupervisoesList($first: Int, $offset: Int, $encaminhamento: Boolean) {\n    supervisoesSessao(first: $first, offset: $offset, necessitaEncaminhamento: $encaminhamento, orderBy: [\"-dataSupervisao\"]) {\n      totalCount\n      edges { node { id dataSupervisao numeroParticipantes necessitaEncaminhamento feedbackPontosFortes feedbackDesafios compromissoFormador supervisor { username } formador { username } localidade { name } identificadorGrupo dataModuloAnterior observacoes praticasPositivasEstrategias desafiosTransmissao autoAvaliacaoPontosFortes autoAvaliacaoPontosAtencao metodologiaPassos sessao { id codigoSessao distrito { name } } } }\n    }\n  }\n"): typeof import('./graphql').SupervisoesListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PepFamilyHead($id: ID) {\n    individual(id: $id, first: 1) { edges { node { uuid firstName lastName } } }\n  }\n"): typeof import('./graphql').PepFamilyHeadDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PepFamilyGroupHead($id: ID) {\n    group(id: $id, first: 1) { edges { node { uuid code head { firstName lastName } } } }\n  }\n"): typeof import('./graphql').PepFamilyGroupHeadDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GrupoFamiliarDetail($codigo: String, $sFirst: Int, $sOffset: Int) {\n    gruposFamiliares(codigo: $codigo, first: 1) {\n      edges { node {\n        id uuid codigo nome numeroFamilias ativo\n        distrito { id uuid name } localidade { id name }\n        sessaopepSet(first: $sFirst, offset: $sOffset) { totalCount edges { node { id uuid codigoSessao dataSessao status } } }\n      } }\n    }\n  }\n"): typeof import('./graphql').GrupoFamiliarDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GrupoFamiliarMembros($codigo: String, $ativos: Boolean, $search: String, $first: Int = 100, $offset: Int = 0) {\n    gruposFamiliares(codigo: $codigo, first: 1) {\n      edges { node { id membros(first: $first, offset: $offset, ativos: $ativos, search: $search) {\n        totalCount\n        edges { node { id uuid dataEntrada dataSaida observacoes agregado { id uuid code head { id uuid firstName lastName } location { name } } } }\n      } } }\n    }\n  }\n"): typeof import('./graphql').GrupoFamiliarMembrosDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GruposDoAgregado($agregadoId: String) {\n    gruposFamiliares(agregadoId: $agregadoId, first: 5) { edges { node { id codigo nome } } }\n  }\n"): typeof import('./graphql').GruposDoAgregadoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AdicionarFamiliasGrupo($input: AdicionarFamiliasGrupoMutationInput!) {\n    adicionarFamiliasGrupo(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').AdicionarFamiliasGrupoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoverFamiliaGrupo($input: RemoverFamiliaGrupoMutationInput!) {\n    removerFamiliaGrupo(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').RemoverFamiliaGrupoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {\n    changePassword(input: $input) {\n      clientMutationId\n    }\n  }\n"): typeof import('./graphql').ChangeMyPasswordDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RegistryIndicators($loc: String, $level: Int) {\n    individuals: individual(first: 1, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    women: individual(first: 1, sex: \"F\", parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    children: individual(first: 1, isChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    idProblems: individual(first: 1, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groups: group(first: 1, isDeleted: false, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groupsWithChild: group(first: 1, isDeleted: false, hasChild: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n    groupIdProblems: group(first: 1, isDeleted: false, isIdProblem: true, parentLocation: $loc, parentLocationLevel: $level) { totalCount }\n  }\n"): typeof import('./graphql').RegistryIndicatorsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query InvoiceCounts {\n    draft: invoice(status: A_0, isDeleted: false, first: 1) { totalCount }\n    validated: invoice(status: A_1, isDeleted: false, first: 1) { totalCount }\n    paid: invoice(status: A_2, isDeleted: false, first: 1) { totalCount }\n    unpaid: invoice(status: A_6, isDeleted: false, first: 1) { totalCount }\n    reconciled: invoice(status: A_7, isDeleted: false, first: 1) { totalCount }\n    cancelled: invoice(status: A_3, isDeleted: false, first: 1) { totalCount }\n  }\n"): typeof import('./graphql').InvoiceCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RoleList($first: Int, $offset: Int, $str: String, $isBlocked: Boolean, $isSystem: Boolean) {\n    role(first: $first, offset: $offset, str: $str, isBlocked: $isBlocked, isSystem: $isSystem, orderBy: [\"name\"]) {\n      totalCount\n      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom rights(first: 1) { totalCount } } }\n    }\n  }\n"): typeof import('./graphql').RoleListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RoleDetail($uuid: String!) {\n    role(uuid: $uuid, first: 1) {\n      edges { node { id uuid name altLanguage isSystem isBlocked validityFrom } }\n    }\n  }\n"): typeof import('./graphql').RoleDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ModulesPermissions { modulesPermissions { modulePermsList { moduleName permissions { permsName permsValue } } } }\n"): typeof import('./graphql').ModulesPermissionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateRole($input: CreateRoleMutationInput!) { createRole(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateRoleDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateRole($input: UpdateRoleMutationInput!) { updateRole(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateRoleDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DuplicateRole($input: DuplicateRoleMutationInput!) { duplicateRole(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DuplicateRoleDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteRole($input: DeleteRoleMutationInput!) { deleteRole(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteRoleDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RoleRights($uuid: String!, $first: Int, $offset: Int) {\n    roleRight(role_Uuid: $uuid, first: $first, offset: $offset) { totalCount edges { node { rightId } } }\n  }\n"): typeof import('./graphql').RoleRightsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UserList($first: Int, $offset: Int, $str: String, $roleId: Int, $districtId: Int, $showDeleted: Boolean) {\n    users(first: $first, offset: $offset, str: $str, roleId: $roleId, districtId: $districtId, showDeleted: $showDeleted, orderBy: [\"iUser__last_name\"]) {\n      totalCount\n      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }\n    }\n  }\n"): typeof import('./graphql').UserListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UserDetail($id: ID!) {\n    users(id: $id, first: 1) {\n      edges { node { id username iUser { id otherNames lastName email phone lastLogin languageId roles { id name } } } }\n    }\n  }\n"): typeof import('./graphql').UserDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateUser($input: CreateUserMutationInput!) { createUser(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateUserDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateUser($input: UpdateUserMutationInput!) { updateUser(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateUserDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteUser($input: DeleteUserMutationInput!) { deleteUser(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteUserDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SchoolLookups($first: Int, $offset: Int) {\n    escolas(ativo: true, orderBy: [\"nome\"], first: $first, offset: $offset) {\n      totalCount\n      edges { node { id uuid nome codigo distrito { id name } } }\n    }\n  }\n"): typeof import('./graphql').SchoolLookupsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ModulosEducacionais($first: Int, $offset: Int, $search: String, $escolaId: String, $distritoId: String, $faixa: ModuloEducacionalFaixaDeFaltas, $nia: String) {\n    modulosEducacionais(first: $first, offset: $offset, search: $search, escolaId: $escolaId, distritoId: $distritoId, faixaDeFaltas: $faixa, nia: $nia, orderBy: [\"nome\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          nome\n          idade\n          sexo\n          anoRegisto\n          nomeEncarregado\n          faixaDeFaltas\n          disciplinas { numeroDeFaltas }\n          aproveitamentoPrimeiroTrimestre\n          dadosEscolaresCorrectos\n          escolaridadeActual\n          escola { id nome distrito { id name } }\n          escolaActual { id nome distrito { id name } }\n          classe { id nome }\n          classeQueFrequenta { id nome }\n          aluno { id nia individual { id uuid } distrito { id name } }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').ModulosEducacionaisDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SchoolFormLookups {\n    classes(ativo: true, orderBy: [\"ordem\"], first: 50) {\n      edges { node { id codigo nome nivel ordem disciplinasAssociadas(first: 50) { edges { node { id quantidadeFaltasAceitaveis limiteFaltas disciplina { id nome nivel quantidadeFaltasAceitaveis } } } } } }\n    }\n    disciplinas(ativo: true, orderBy: [\"nome\"], first: 100) { edges { node { id nome nivel quantidadeFaltasAceitaveis } } }\n  }\n"): typeof import('./graphql').SchoolFormLookupsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AlunoList($first: Int, $offset: Int, $search: String, $sexo: AlunoSexo, $distritoId: ID, $escolaId: ID, $escolaridadeActual: AlunoEscolaridadeActual, $ativo: Boolean, $nia: String) {\n    alunos(first: $first, nia: $nia, offset: $offset, search: $search, sexo: $sexo, distritoId: $distritoId, escolaId: $escolaId, escolaridadeActual: $escolaridadeActual, ativo: $ativo, orderBy: [\"individual__last_name\"]) {\n      totalCount\n      edges { node {\n        id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia\n        escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo\n        distrito { id uuid name } localidade { id name }\n        escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n        individual { id uuid }\n      } }\n    }\n  }\n"): typeof import('./graphql').AlunoListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AlunoDetail($id: ID!) {\n    aluno(id: $id) {\n      id uuid nia firstName lastName dob sexo idMembroCrianca idDaCrianca nomeEncarregado pontoReferencia meioResidencia\n      escolaridadeActual dadosEscolaresCorrectos anoLectivo ativo\n      distrito { id uuid name } localidade { id name }\n      escola { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n      individual { id uuid }\n    }\n  }\n"): typeof import('./graphql').AlunoDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ModuloEducacionalDetail($id: ID!) {\n    moduloEducacional(id: $id) {\n      id uuid nome idade sexo anoRegisto nomeEncarregado idMembroCrianca idDaCrianca dataNascimento escolaridadeActual\n      dadosEscolaresCorrectos informacoesLocalizacao observacoes\n      aluno { id firstName lastName distrito { id name } }\n      escola { id nome distrito { id name } } escolaActual { id nome distrito { id name } } classe { id nome } classeQueFrequenta { id nome }\n      disciplinas { disciplina { id nome nivel } tipo numeroDeFaltas trimestre }\n    }\n  }\n"): typeof import('./graphql').ModuloEducacionalDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateAluno($input: CreateAlunoMutationInput!) { createAluno(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateAlunoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateAluno($input: UpdateAlunoMutationInput!) { updateAluno(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateAlunoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteAluno($input: DeleteAlunoMutationInput!) { deleteAluno(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteAlunoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateModuloEducacional($input: CreateModuloEducacionalMutationInput!) { createModuloEducacional(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateModuloEducacionalDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateModuloEducacional($input: UpdateModuloEducacionalMutationInput!) { updateModuloEducacional(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateModuloEducacionalDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteModuloEducacional($input: DeleteModuloEducacionalMutationInput!) { deleteModuloEducacional(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteModuloEducacionalDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ChangeIndividualGroup($input: ChangeIndividualGroupMutationInput!) {\n    changeIndividualGroup(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').ChangeIndividualGroupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query IndividualHousehold($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges { node { groupindividuals { edges { node { role group { code jsonExt location { uuid name type parent { uuid name type } } head { firstName lastName } } } } } } }\n    }\n  }\n"): typeof import('./graphql').IndividualHouseholdDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ReferralTypesCatalog {\n    tiposEncaminhamento(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n"): typeof import('./graphql').ReferralTypesCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTipoEncaminhamentoCat($input: CreateTipoEncaminhamentoMutationInput!) {\n    createTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTipoEncaminhamentoCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTipoEncaminhamentoCat($input: UpdateTipoEncaminhamentoMutationInput!) {\n    updateTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTipoEncaminhamentoCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTipoEncaminhamentoCat($input: DeleteTipoEncaminhamentoMutationInput!) {\n    deleteTipoEncaminhamento(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTipoEncaminhamentoCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketFlagsCatalog {\n    ticketFlags(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n"): typeof import('./graphql').TicketFlagsCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketFlagCat($input: CreateTicketFlagMutationInput!) {\n    createTicketFlag(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketFlagCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicketFlagCat($input: UpdateTicketFlagMutationInput!) {\n    updateTicketFlag(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketFlagCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketFlagCat($input: DeleteTicketFlagMutationInput!) {\n    deleteTicketFlag(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketFlagCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketCategoriesCatalog {\n    ticketCategories(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao parent { id } } }\n    }\n  }\n"): typeof import('./graphql').TicketCategoriesCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketCategoryCat($input: CreateTicketCategoryMutationInput!) {\n    createTicketCategory(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketCategoryCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicketCategoryCat($input: UpdateTicketCategoryMutationInput!) {\n    updateTicketCategory(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketCategoryCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketCategoryCat($input: DeleteTicketCategoryMutationInput!) {\n    deleteTicketCategory(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketCategoryCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketChannelsCatalog {\n    ticketChannels(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n"): typeof import('./graphql').TicketChannelsCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketChannelCat($input: CreateTicketChannelMutationInput!) {\n    createTicketChannel(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketChannelCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicketChannelCat($input: UpdateTicketChannelMutationInput!) {\n    updateTicketChannel(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketChannelCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketChannelCat($input: DeleteTicketChannelMutationInput!) {\n    deleteTicketChannel(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketChannelCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketPrioritiesCatalog {\n    ticketPriorities(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo ordem } }\n    }\n  }\n"): typeof import('./graphql').TicketPrioritiesCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketPriorityCat($input: CreateTicketPriorityMutationInput!) {\n    createTicketPriority(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketPriorityCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicketPriorityCat($input: UpdateTicketPriorityMutationInput!) {\n    updateTicketPriority(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketPriorityCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketPriorityCat($input: DeleteTicketPriorityMutationInput!) {\n    deleteTicketPriority(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketPriorityCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PepModulesCatalog {\n    modulosPep(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao ordem duracaoSemanas } }\n    }\n  }\n"): typeof import('./graphql').PepModulesCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateModuloPepCat($input: CreateModuloPEPMutationInput!) {\n    createModuloPep(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateModuloPepCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateModuloPepCat($input: UpdateModuloPEPMutationInput!) {\n    updateModuloPep(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateModuloPepCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteModuloPepCat($input: DeleteModuloPEPMutationInput!) {\n    deleteModuloPep(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteModuloPepCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketInvolvedPartiesCatalog {\n    ticketInvolvedParties(first: 100, orderBy: [\"codigo\"]) {\n      totalCount\n      edges { node { id uuid codigo nome ativo descricao } }\n    }\n  }\n"): typeof import('./graphql').TicketInvolvedPartiesCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketInvolvedPartyCat($input: CreateTicketInvolvedPartyMutationInput!) {\n    createTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketInvolvedPartyCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicketInvolvedPartyCat($input: UpdateTicketInvolvedPartyMutationInput!) {\n    updateTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketInvolvedPartyCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketInvolvedPartyCat($input: DeleteTicketInvolvedPartyMutationInput!) {\n    deleteTicketInvolvedParty(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketInvolvedPartyCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TicketAttachmentTypesCatalog {\n    ticketAttachmentType(first: 100) { edges { node { id ticketAttachmentType ticketGeneralType isAutogenerated validityTo } } }\n  }\n"): typeof import('./graphql').TicketAttachmentTypesCatalogDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTicketAttachmentTypeCat($input: CreateTicketAttachmentTypeMutationInput!) {\n    createTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateTicketAttachmentTypeCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTicketAttachmentTypeCat($input: UpdateTicketAttachmentTypeMutationInput!) {\n    updateTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateTicketAttachmentTypeCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTicketAttachmentTypeCat($input: DeleteTicketAttachmentTypeMutationInput!) {\n    deleteTicketAttachmentType(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteTicketAttachmentTypeCatDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsContracts {\n    contract(first: 100, orderBy: [\"-dateCreated\"], isDeleted: false) {\n      edges { node { id code state amountDue amountNotified paymentReference dateValidFrom dateValidTo datePaymentDue amendment policyHolder { id code tradeName } } }\n    }\n  }\n"): typeof import('./graphql').SettingsContractsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PolicyHolders {\n    policyHolder(first: 100, isDeleted: false, orderBy: [\"code\"]) { edges { node { id code tradeName } } }\n  }\n"): typeof import('./graphql').PolicyHoldersDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateContractSet($input: CreateContractMutationInput!) { createContract(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateContractSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateContractSet($input: UpdateContractMutationInput!) { updateContract(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateContractSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteContractSet($input: DeleteContractMutationInput!) { deleteContract(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteContractSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SubmitContractSet($input: SubmitContractMutationInput!) { submitContract(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').SubmitContractSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ApproveContractSet($input: ApproveContractMutationInput!) { approveContract(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').ApproveContractSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CounterContractSet($input: CounterContractMutationInput!) { counterContract(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CounterContractSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsSubjects {\n    disciplinas(first: 100, orderBy: [\"nome\"]) {\n      edges { node { id uuid nome nivel ativo quantidadeFaltasAceitaveis } }\n    }\n  }\n"): typeof import('./graphql').SettingsSubjectsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsGrades {\n    classes(first: 100, orderBy: [\"ordem\"]) {\n      edges {\n        node {\n          id uuid codigo nome nivel ordem ativo\n          disciplinasAssociadas(first: 100) { edges { node { id quantidadeFaltasAceitaveis disciplina { id nome } } } }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').SettingsGradesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsCoordinations {\n    coordenacoesDistritais(first: 100) {\n      edges {\n        node {\n          id uuid ativo observacoes\n          distrito { id uuid name }\n          coordenador { id username }\n          tecnicoAdministrativo { id username }\n          tecnicosOperacionais { id tecnico { id username } }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').SettingsCoordinationsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateDisciplinaSet($input: CreateDisciplinaMutationInput!) {\n    createDisciplina(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateDisciplinaSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateClasseSet($input: CreateClasseMutationInput!) {\n    createClasse(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateClasseSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCoordenacaoDistritalSet($input: CreateCoordenacaoDistritalMutationInput!) {\n    createCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').CreateCoordenacaoDistritalSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateDisciplinaSet($input: UpdateDisciplinaMutationInput!) {\n    updateDisciplina(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateDisciplinaSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateClasseSet($input: UpdateClasseMutationInput!) {\n    updateClasse(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateClasseSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCoordenacaoDistritalSet($input: UpdateCoordenacaoDistritalMutationInput!) {\n    updateCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').UpdateCoordenacaoDistritalSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteDisciplinaSet($input: DeleteDisciplinaMutationInput!) {\n    deleteDisciplina(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteDisciplinaSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteClasseSet($input: DeleteClasseMutationInput!) {\n    deleteClasse(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteClasseSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteCoordenacaoDistritalSet($input: DeleteCoordenacaoDistritalMutationInput!) {\n    deleteCoordenacaoDistrital(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').DeleteCoordenacaoDistritalSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsSchools($first: Int, $offset: Int) {\n    escolas(first: $first, offset: $offset, orderBy: [\"nome\"]) {\n      totalCount\n      edges { node { id uuid nome codigo nivel ativo distrito { id uuid name } localidade { id uuid name } } }\n    }\n  }\n"): typeof import('./graphql').SettingsSchoolsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateEscolaSet($input: CreateEscolaMutationInput!) { createEscola(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateEscolaSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateEscolaSet($input: UpdateEscolaMutationInput!) { updateEscola(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateEscolaSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteEscolaSet($input: DeleteEscolaMutationInput!) { deleteEscola(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteEscolaSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query EtlServices { etlServicesByServiceName { etlServices { nameOfService } } }\n"): typeof import('./graphql').EtlServicesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RunEtl($input: ETLServiceMutationInput!) { etlServiceMutation(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').RunEtlDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsLocations($type: String, $parentUuid: String, $first: Int, $offset: Int) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"code\"], first: $first, offset: $offset) {\n      pageInfo { hasNextPage }\n      edges { node { id uuid code name type malePopulation femalePopulation otherPopulation families parent { id uuid code name } } }\n    }\n  }\n"): typeof import('./graphql').SettingsLocationsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateLocationSet($input: CreateLocationMutationInput!) { createLocation(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateLocationSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateLocationSet($input: UpdateLocationMutationInput!) { updateLocation(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateLocationSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteLocationSet($input: DeleteLocationMutationInput!) { deleteLocation(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteLocationSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query OpenSearchDashboards {\n    opensearchDashboard(first: 100, orderBy: [\"name\"]) {\n      edges { node { id uuid name url synchDisabled dateUpdated } }\n    }\n  }\n"): typeof import('./graphql').OpenSearchDashboardsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateDashboardSet($input: UpdateOpenSearchDashboardMutationInput!) { updateDashboard(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateDashboardSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsPaymentPoints {\n    paymentPoint(isDeleted: false, first: 100, orderBy: [\"name\"]) {\n      edges { node { id uuid name location { id uuid name type parent { id uuid name } } ppm { id username } } }\n    }\n  }\n"): typeof import('./graphql').SettingsPaymentPointsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsPaymentPlans {\n    paymentPlan(isDeleted: false, first: 100, orderBy: [\"code\"]) {\n      edges { node { id code name calculation benefitPlanId benefitPlanTypeName periodicity dateValidFrom dateValidTo jsonExt } }\n    }\n  }\n"): typeof import('./graphql').SettingsPaymentPlansDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CalculationRules {\n    calculationRules { calculationRules { uuid calculationClassName description status } }\n  }\n"): typeof import('./graphql').CalculationRulesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePaymentPointSet($input: CreatePaymentPointMutationInput!) { createPaymentPoint(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreatePaymentPointSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdatePaymentPointSet($input: UpdatePaymentPointMutationInput!) { updatePaymentPoint(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdatePaymentPointSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeletePaymentPointSet($input: DeletePaymentPointMutationInput!) { deletePaymentPoint(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeletePaymentPointSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreatePaymentPlanSet($input: CreatePaymentPlanMutationInput!) { createPaymentPlan(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreatePaymentPlanSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdatePaymentPlanSet($input: UpdatePaymentPlanMutationInput!) { updatePaymentPlan(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdatePaymentPlanSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeletePaymentPlanSet($input: DeletePaymentPlanMutationInput!) { deletePaymentPlan(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeletePaymentPlanSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SettingsTaskGroups {\n    taskGroup(isDeleted: false, first: 100, orderBy: [\"code\"]) {\n      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username } } } } } }\n    }\n  }\n"): typeof import('./graphql').SettingsTaskGroupsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateTaskGroupSet($input: CreateTaskGroupMutationInput!) { createTaskGroup(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateTaskGroupSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateTaskGroupSet($input: UpdateTaskGroupMutationInput!) { updateTaskGroup(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').UpdateTaskGroupSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTaskGroupSet($input: DeleteTaskGroupMutationInput!) { deleteTaskGroup(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteTaskGroupSetDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TaskGroupDetail($id: ID!) {\n    taskGroup(id: $id, first: 1) {\n      edges { node { id uuid code completionPolicy jsonExt taskexecutorSet(isDeleted: false, first: 100) { edges { node { id user { id username iUser { otherNames lastName email } } } } } } }\n    }\n  }\n"): typeof import('./graphql').TaskGroupDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UserPick($str: String) {\n    users(str: $str, first: 20, orderBy: [\"iUser__last_name\"]) {\n      edges { node { id username iUser { otherNames lastName email } } }\n    }\n  }\n"): typeof import('./graphql').UserPickDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TaskList($first: Int, $offset: Int, $status: TaskStatus, $source: String, $entityIds: [UUID], $search: String) {\n    task(first: $first, offset: $offset, status: $status, source: $source, entityIds: $entityIds, entityString_Icontains: $search, isDeleted: false, orderBy: [\"-dateCreated\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          source\n          entityId\n          entityString\n          status\n          businessEvent\n          businessStatus\n          businessData\n          dateCreated\n          userCreated { username }\n          taskGroup { id uuid code }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').TaskListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResolveTask($input: ResolveTaskMutationInput!) {\n    resolveTask(input: $input) { clientMutationId internalId }\n  }\n"): typeof import('./graphql').ResolveTaskDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TaskDetail($id: ID!) {\n    task(id: $id, first: 1) {\n      edges { node { id uuid source entityId entityString status businessEvent businessStatus businessData dateCreated dateUpdated userCreated { username } taskGroup { id uuid code } } }\n    }\n  }\n"): typeof import('./graphql').TaskDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query InvoiceList($first: Int, $offset: Int, $code: String, $status: InvoiceStatus) {\n    invoice(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: [\"-dateInvoice\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          codeExt\n          dateInvoice\n          dateDue\n          datePayed\n          amountTotal\n          currencyCode\n          status\n          subjectTypeName\n          subject\n          thirdpartyTypeName\n          thirdparty\n          paymentReference\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').InvoiceListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BillList($first: Int, $offset: Int, $code: String, $status: BillStatus) {\n    bill(first: $first, offset: $offset, code_Icontains: $code, status: $status, isDeleted: false, orderBy: [\"-dateBill\"]) {\n      totalCount\n      edges {\n        node {\n          id\n          code\n          codeExt\n          dateBill\n          dateDue\n          datePayed\n          amountTotal\n          currencyCode\n          status\n          subjectTypeName\n          subject\n          thirdpartyTypeName\n          thirdparty\n          paymentReference\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').BillListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateInvoicePayment($input: CreateInvoicePaymentMutationInput!) { createInvoicePayment(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateInvoicePaymentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBillPayment($input: CreateBillPaymentMutationInput!) { createBillPayment(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').CreateBillPaymentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BillDetail($id: ID!) {\n    bill(id: $id, first: 1) {\n      edges { node {\n        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal\n        dateBill dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty\n        dateCreated dateUpdated userCreated { username } userUpdated { username }\n        lineItemsBill(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }\n        paymentsBill(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }\n      } }\n    }\n  }\n"): typeof import('./graphql').BillDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query InvoiceDetail($id: ID!) {\n    invoice(id: $id, first: 1) {\n      edges { node {\n        id code codeExt codeTp status currencyCode currencyTpCode amountNet amountDiscount amountTotal\n        dateInvoice dateDue datePayed note terms paymentReference subjectTypeName subject thirdpartyTypeName thirdparty\n        dateCreated dateUpdated userCreated { username } userUpdated { username }\n        lineItems(first: 100, isDeleted: false) { totalCount edges { node { id code description quantity unitPrice discount deduction amountNet amountTotal } } }\n        payments(first: 100, isDeleted: false) { totalCount edges { node { id codeTp codeExt codeReceipt label status amountPayed fees amountReceived datePayment paymentOrigin } } }\n      } }\n    }\n  }\n"): typeof import('./graphql').InvoiceDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteBill($input: DeleteBillMutationInput!) { deleteBill(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteBillDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteInvoice($input: DeleteInvoiceMutationInput!) { deleteInvoice(input: $input) { clientMutationId internalId } }\n"): typeof import('./graphql').DeleteInvoiceDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PaymentInvoicesBySubject($subject: UUID!) {\n    paymentInvoice(subjectIds: [$subject], first: 100, isDeleted: false, orderBy: [\"-datePayment\"]) {\n      edges { node { id codeTp codeExt codeReceipt label reconciliationStatus fees amountReceived datePayment paymentOrigin payerRef payerName } }\n    }\n  }\n"): typeof import('./graphql').PaymentInvoicesBySubjectDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GlobalSearch($term: String!, $first: Int) {\n    globalSearch(term: $term, first: $first) {\n      type\n      id\n      uuid\n      label\n      sublabel\n    }\n  }\n"): typeof import('./graphql').GlobalSearchDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
