/** Mock of the openIMIS core roles (role, modulesPermissions, create/update/delete/duplicate). */
export interface MockRole { uuid: string; legacyId: number; name: string; altLanguage: string | null; isSystem: number; isBlocked: boolean; rights: number[]; validityFrom: string; isDeleted: boolean; users: number }

/** A cut of what core's `modulesPermissions` returns: module name, then each gql_* permission and its code. */
export const MODULE_PERMISSIONS: { moduleName: string; permissions: [string, number][] }[] = [
  { moduleName: 'core', permissions: [['gql_query_users_perms', 121701], ['gql_mutation_create_users_perms', 121702], ['gql_mutation_update_users_perms', 121703], ['gql_mutation_delete_users_perms', 121704],
    ['gql_query_roles_perms', 122001], ['gql_mutation_create_roles_perms', 122002], ['gql_mutation_update_roles_perms', 122003], ['gql_mutation_delete_roles_perms', 122004], ['gql_mutation_duplicate_roles_perms', 122005]] },
  { moduleName: 'individual', permissions: [['gql_individual_search_perms', 159001], ['gql_individual_create_perms', 159002], ['gql_individual_update_perms', 159003], ['gql_individual_delete_perms', 159004],
    ['gql_group_search_perms', 180001], ['gql_group_create_perms', 180002], ['gql_group_update_perms', 180003], ['gql_group_delete_perms', 180004]] },
  { moduleName: 'social_protection', permissions: [['gql_benefit_plan_search_perms', 160001], ['gql_benefit_plan_create_perms', 160002], ['gql_benefit_plan_update_perms', 160003], ['gql_benefit_plan_delete_perms', 160004], ['gql_beneficiary_search_perms', 170001], ['gql_beneficiary_create_perms', 170002], ['gql_beneficiary_update_perms', 170003], ['gql_beneficiary_delete_perms', 170004]] },
  { moduleName: 'pep_plus', permissions: [['gql_query_pep_perms', 159000], ['gql_mutation_create_sessao_perms', 159021], ['gql_mutation_update_sessao_perms', 159022], ['gql_mutation_presenca_perms', 159031],
    ['gql_mutation_execucao_perms', 159041], ['gql_mutation_supervisao_perms', 159051], ['gql_query_modulo_educacional_perms', 159060], ['gql_mutation_modulo_educacional_perms', 159061], ['gql_mutation_delete_modulo_educacional_perms', 159062],
    ['gql_mutation_faltas_perms', 159063], ['gql_mutation_grupo_familiar_perms', 159071], ['gql_mutation_relatorio_distrital_perms', 159081], ['gql_mutation_modulo_pep_perms', 159011], ['gql_mutation_escola_perms', 159012], ['gql_mutation_classe_disciplina_perms', 159013], ['gql_mutation_tipo_encaminhamento_perms', 159014], ['gql_mutation_coordenacao_distrital_perms', 159121], ['gql_mutation_delete_coordenacao_distrital_perms', 159122]] },
  { moduleName: 'grievance_social_protection', permissions: [['gql_query_tickets_perms', 127000], ['gql_mutation_create_tickets_perms', 127001], ['gql_mutation_update_tickets_perms', 127002], ['gql_mutation_delete_tickets_perms', 127003]] },
  { moduleName: 'payroll', permissions: [['gql_payroll_search_perms', 202001], ['gql_payroll_create_perms', 202002], ['gql_payroll_update_perms', 202003], ['gql_payroll_delete_perms', 202004]] },
  { moduleName: 'payment_cycle', permissions: [['gql_payment_cycle_search_perms', 200001], ['gql_payment_cycle_create_perms', 200002], ['gql_payment_cycle_update_perms', 200003]] },
  { moduleName: 'invoice', permissions: [['gql_invoice_search_perms', 155101], ['gql_invoice_create_perms', 155102], ['gql_invoice_update_perms', 155103]] },
  { moduleName: 'report', permissions: [['gql_reports_perms', 131200]] },
  { moduleName: 'tasks_management', permissions: [['gql_task_search_perms', 190001], ['gql_task_create_perms', 190002], ['gql_task_update_perms', 190003]] },
]

const ALL = [...new Set(MODULE_PERMISSIONS.flatMap((m) => m.permissions.map(([, v]) => v)))]
export function createRoles(): MockRole[] {
  const r = (legacyId: number, name: string, altLanguage: string | null, isSystem: number, rights: number[], users: number, isBlocked = false): MockRole =>
    ({ uuid: crypto.randomUUID(), legacyId, name, altLanguage, isSystem, isBlocked, rights, validityFrom: '2025-01-15T09:00:00', isDeleted: false, users })
  return [
    r(1, 'Administrador', 'Administrator', 64, [...ALL, ...Array.from({ length: 70 }, (_, i) => 101001 + i)], 2), // > 100 rights: exercises paging
    r(2, 'Operador distrital', 'District operator', 0, [159001, 159002, 159003, 180001, 180002, 180003, 127000, 127001], 14),
    r(3, 'Facilitador PEP+', 'PEP+ facilitator', 0, [159000, 159021, 159022, 159031, 159041, 159071], 38),
    r(4, 'Supervisor PEP+', 'PEP+ supervisor', 0, [159000, 159021, 159022, 159031, 159041, 159051, 159071, 159081], 7),
    r(5, 'Técnico de escola', 'School officer', 0, [159001, 159060, 159061, 159063], 21),
    r(6, 'Gestor de pagamentos', 'Payment manager', 0, [160001, 202001, 202002, 200001, 155101, 131200], 4),
    r(7, 'Gestor de reclamações', 'Grievance officer', 0, [127000, 127001, 127002, 159001, 180001], 6),
    r(8, 'Consulta', 'Read-only', 0, [159000, 159001, 159060, 180001, 160001, 127000, 202001, 131200], 9),
    r(9, 'Antigo inquiridor', 'Former enumerator', 0, [159001, 159002], 0, true),
  ]
}

export interface MockAdminUser {
  uuid: string; iUserId: number; username: string; otherNames: string; lastName: string; email: string | null; phone: string | null
  languageId: string; roleIds: number[]; districtIds: number[]; lastLogin: string | null; isDeleted: boolean
}

export function createAdminUsers(districtIds: number[]): MockAdminUser[] {
  const u = (i: number, username: string, otherNames: string, lastName: string, roleIds: number[], d: number[], lastLogin: string | null): MockAdminUser => ({
    uuid: crypto.randomUUID(), iUserId: i, username, otherNames, lastName, email: `${username}@protecaosocial.gov.st`, phone: `+239 99${String(10000 + i * 137).slice(-5)}`,
    languageId: 'pt', roleIds, districtIds: d, lastLogin, isDeleted: false,
  })
  const [d1, d2, d3, d4] = districtIds
  return [
    u(1, 'admin', 'Ana', 'Admin', [1], [], '2026-12-07T08:12:00'),
    u(2, 'operador', 'Osvaldo', 'Operador', [2], [d1], '2026-12-06T16:40:00'),
    u(3, 'mbraganca', 'Maria', 'Bragança', [3], [d2], '2026-12-05T10:02:00'),
    u(4, 'jneto', 'João', 'Neto', [4, 3], [d2, d3], '2026-12-07T07:55:00'),
    u(5, 'lcosta', 'Lúcia', 'Costa', [5], [d1], null),
    u(6, 'pvaz', 'Paulo', 'Vaz', [6], [], '2026-11-28T14:20:00'),
    u(7, 'rlima', 'Rosa', 'Lima', [7, 8], [d4], '2026-12-02T09:31:00'),
    u(8, 'tsantos', 'Tomé', 'Santos', [8], [d3], '2026-10-15T11:00:00'),
  ]
}
