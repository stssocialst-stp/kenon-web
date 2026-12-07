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
    "\n  query Locations($type: String, $parentUuid: String) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"name\"]) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n        }\n      }\n    }\n  }\n": typeof types.LocationsDocument,
    "\n  query GroupList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $hasChild: Boolean\n    $isIdProblem: Boolean\n  ) {\n    group(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      hasChild: $hasChild\n      isIdProblem: $isIdProblem\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupListDocument,
    "\n  query GroupDetail($id: ID!) {\n    group(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          dateCreated\n          dateUpdated\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupDetailDocument,
    "\n  query HomeSummary {\n    dashboardSummary {\n      individualsCount\n      householdsCount\n      openTicketsCount\n      pendingPayrollsCount\n      monthlyPayments {\n        month\n        count\n        amount\n      }\n    }\n  }\n": typeof types.HomeSummaryDocument,
    "\n  query RecentActivity($first: Int) {\n    mutationLogs(first: $first, orderBy: [\"-requestDateTime\"]) {\n      edges {\n        node {\n          id\n          clientMutationLabel\n          requestDateTime\n          status\n          user {\n            username\n          }\n        }\n      }\n    }\n  }\n": typeof types.RecentActivityDocument,
    "\n  query IndividualList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $isIdProblem: Boolean\n    $isChild: Boolean\n  ) {\n    individual(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isIdProblem: $isIdProblem\n      isChild: $isChild\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          distrito\n          location {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualListDocument,
    "\n  query IndividualDetail($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          contactoTelefonico\n          dateCreated\n          dateUpdated\n          version\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n              parent {\n                id\n                uuid\n                name\n                type\n              }\n            }\n          }\n          groupindividuals {\n            edges {\n              node {\n                id\n                role\n                recipientType\n                group {\n                  id\n                  uuid\n                  code\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualDetailDocument,
    "\n  query IndividualByMutation($clientMutationId: String!) {\n    individual(clientMutationId: $clientMutationId, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n        }\n      }\n    }\n  }\n": typeof types.IndividualByMutationDocument,
    "\n  query IndividualHistory($id: ID!, $first: Int) {\n    individualHistory(id: $id, first: $first, orderBy: [\"-version\"]) {\n      edges {\n        node {\n          historyId\n          version\n          dateUpdated\n          firstName\n          lastName\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n": typeof types.IndividualHistoryDocument,
    "\n  query GroupMembers($groupId: ID!) {\n    groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {\n      totalCount\n      edges {\n        node {\n          id\n          role\n          recipientType\n          jsonExt\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": typeof types.GroupMembersDocument,
    "\n  mutation CreateIndividual($input: CreateIndividualMutationInput!) {\n    createIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": typeof types.CreateIndividualDocument,
    "\n  mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {\n    updateIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": typeof types.UpdateIndividualDocument,
    "\n  mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {\n    deleteIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": typeof types.DeleteIndividualDocument,
    "\n  query DuplicateCandidates($lastName: String, $dob: Date) {\n    individual(lastName_Iexact: $lastName, dob: $dob, first: 3, isDeleted: false) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          location {\n            name\n          }\n        }\n      }\n    }\n  }\n": typeof types.DuplicateCandidatesDocument,
    "\n  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {\n    changePassword(input: $input) {\n      clientMutationId\n    }\n  }\n": typeof types.ChangeMyPasswordDocument,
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
    "\n  query Locations($type: String, $parentUuid: String) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"name\"]) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n        }\n      }\n    }\n  }\n": types.LocationsDocument,
    "\n  query GroupList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $hasChild: Boolean\n    $isIdProblem: Boolean\n  ) {\n    group(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      hasChild: $hasChild\n      isIdProblem: $isIdProblem\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.GroupListDocument,
    "\n  query GroupDetail($id: ID!) {\n    group(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          dateCreated\n          dateUpdated\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.GroupDetailDocument,
    "\n  query HomeSummary {\n    dashboardSummary {\n      individualsCount\n      householdsCount\n      openTicketsCount\n      pendingPayrollsCount\n      monthlyPayments {\n        month\n        count\n        amount\n      }\n    }\n  }\n": types.HomeSummaryDocument,
    "\n  query RecentActivity($first: Int) {\n    mutationLogs(first: $first, orderBy: [\"-requestDateTime\"]) {\n      edges {\n        node {\n          id\n          clientMutationLabel\n          requestDateTime\n          status\n          user {\n            username\n          }\n        }\n      }\n    }\n  }\n": types.RecentActivityDocument,
    "\n  query IndividualList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $isIdProblem: Boolean\n    $isChild: Boolean\n  ) {\n    individual(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isIdProblem: $isIdProblem\n      isChild: $isChild\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          distrito\n          location {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n": types.IndividualListDocument,
    "\n  query IndividualDetail($id: ID!) {\n    individual(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          contactoTelefonico\n          dateCreated\n          dateUpdated\n          version\n          location {\n            id\n            uuid\n            name\n            type\n            parent {\n              id\n              uuid\n              name\n              type\n              parent {\n                id\n                uuid\n                name\n                type\n              }\n            }\n          }\n          groupindividuals {\n            edges {\n              node {\n                id\n                role\n                recipientType\n                group {\n                  id\n                  uuid\n                  code\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n": types.IndividualDetailDocument,
    "\n  query IndividualByMutation($clientMutationId: String!) {\n    individual(clientMutationId: $clientMutationId, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n        }\n      }\n    }\n  }\n": types.IndividualByMutationDocument,
    "\n  query IndividualHistory($id: ID!, $first: Int) {\n    individualHistory(id: $id, first: $first, orderBy: [\"-version\"]) {\n      edges {\n        node {\n          historyId\n          version\n          dateUpdated\n          firstName\n          lastName\n          userUpdated {\n            username\n          }\n        }\n      }\n    }\n  }\n": types.IndividualHistoryDocument,
    "\n  query GroupMembers($groupId: ID!) {\n    groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {\n      totalCount\n      edges {\n        node {\n          id\n          role\n          recipientType\n          jsonExt\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n": types.GroupMembersDocument,
    "\n  mutation CreateIndividual($input: CreateIndividualMutationInput!) {\n    createIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": types.CreateIndividualDocument,
    "\n  mutation UpdateIndividual($input: UpdateIndividualMutationInput!) {\n    updateIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": types.UpdateIndividualDocument,
    "\n  mutation DeleteIndividual($input: DeleteIndividualMutationInput!) {\n    deleteIndividual(input: $input) {\n      clientMutationId\n      internalId\n    }\n  }\n": types.DeleteIndividualDocument,
    "\n  query DuplicateCandidates($lastName: String, $dob: Date) {\n    individual(lastName_Iexact: $lastName, dob: $dob, first: 3, isDeleted: false) {\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          location {\n            name\n          }\n        }\n      }\n    }\n  }\n": types.DuplicateCandidatesDocument,
    "\n  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {\n    changePassword(input: $input) {\n      clientMutationId\n    }\n  }\n": types.ChangeMyPasswordDocument,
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
export function graphql(source: "\n  query Locations($type: String, $parentUuid: String) {\n    locations(type: $type, parent_Uuid: $parentUuid, orderBy: [\"name\"]) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          name\n          type\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').LocationsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $hasChild: Boolean\n    $isIdProblem: Boolean\n  ) {\n    group(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      hasChild: $hasChild\n      isIdProblem: $isIdProblem\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            vulgo\n            numDocId\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GroupDetail($id: ID!) {\n    group(id: $id, first: 1) {\n      edges {\n        node {\n          id\n          uuid\n          code\n          jsonExt\n          dateCreated\n          dateUpdated\n          location {\n            id\n            name\n            type\n            parent {\n              id\n              name\n              type\n            }\n          }\n          head {\n            id\n            uuid\n            firstName\n            lastName\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupDetailDocument;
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
export function graphql(source: "\n  query IndividualList(\n    $first: Int\n    $offset: Int\n    $search: String\n    $orderBy: [String]\n    $sex: String\n    $parentLocation: String\n    $parentLocationLevel: Int\n    $isIdProblem: Boolean\n    $isChild: Boolean\n  ) {\n    individual(\n      first: $first\n      offset: $offset\n      search: $search\n      orderBy: $orderBy\n      sex: $sex\n      parentLocation: $parentLocation\n      parentLocationLevel: $parentLocationLevel\n      isIdProblem: $isIdProblem\n      isChild: $isChild\n      isDeleted: false\n    ) {\n      totalCount\n      edges {\n        node {\n          id\n          uuid\n          firstName\n          lastName\n          dob\n          nib\n          jsonExt\n          sexo\n          vulgo\n          numDocId\n          distrito\n          location {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').IndividualListDocument;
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
export function graphql(source: "\n  query GroupMembers($groupId: ID!) {\n    groupIndividual(group_Id: $groupId, isDeleted: false, first: 50) {\n      totalCount\n      edges {\n        node {\n          id\n          role\n          recipientType\n          jsonExt\n          individual {\n            id\n            uuid\n            firstName\n            lastName\n            dob\n            sexo\n            jsonExt\n          }\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GroupMembersDocument;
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
export function graphql(source: "\n  mutation ChangeMyPassword($input: ChangePasswordMutationInput!) {\n    changePassword(input: $input) {\n      clientMutationId\n    }\n  }\n"): typeof import('./graphql').ChangeMyPasswordDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GlobalSearch($term: String!, $first: Int) {\n    globalSearch(term: $term, first: $first) {\n      type\n      id\n      uuid\n      label\n      sublabel\n    }\n  }\n"): typeof import('./graphql').GlobalSearchDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
