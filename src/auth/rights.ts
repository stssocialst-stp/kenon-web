/**
 * Permission codes checked against `user.rights` (from /api/core/users/current_user/).
 *
 * Confirmed with the backend: core, individual, grievance, payroll and
 * social_protection use the openIMIS 25.04 defaults. PEP+ codes come from
 * openimis-be-pep_plus_py (pep_plus/apps.py): every PEP+ query, including school
 * attendance, is gated by 159001. Everything that checks a right goes through
 * this file, so a change here is enough.
 */
export const RIGHTS = {
  individualSearch: 159001,
  individualCreate: 159002,
  individualUpdate: 159003,
  individualDelete: 159004,
  groupSearch: 180001,
  groupCreate: 180002,
  groupUpdate: 180003,
  groupDelete: 180004,
  benefitPlanSearch: 160001,
  benefitPlanCreate: 160002,
  beneficiarySearch: 170001,
  beneficiaryCreate: 170002,
  beneficiaryUpdate: 170003,
  pepSearch: 159001,
  pepSessionCreate: 159021,
  pepSessionUpdate: 159022,
  pepAttendance: 159031,
  pepExecution: 159041,
  pepSupervision: 159051,
  pepFamilyGroup: 159071,
  pepDistrictReport: 159081,
  pepModules: 159011,
  schoolsManage: 159012,
  gradesManage: 159013,
  referralTypes: 159014,
  districtCoordination: 159121,
  districtCoordinationDelete: 159122,
  ticketUpdate: 127002,
  paymentPointManage: 201002,
  paymentPlanManage: 157102,
  taskGroupManage: 190002,
  taskGroupDelete: 190004,
  paymentPointDelete: 201004,
  paymentPlanDelete: 157104,
  contractCreate: 152102,
  contractUpdate: 152103,
  contractDelete: 152104,
  contractSubmit: 152107,
  contractApprove: 152108,
  dashboardSearch: 199001,
  dashboardUpdate: 199003,
  schoolAttendanceSearch: 159001,
  schoolManage: 159061,
  schoolDelete: 159062,
  schoolAbsences: 159063,
  ticketSearch: 127000,
  ticketCreate: 127001,
  payrollSearch: 202001,
  payrollCreate: 202002,
  paymentCycleSearch: 200001,
  invoiceSearch: 155101,
  invoicePaymentCreate: 155202,
  billPaymentCreate: 156202,
  reportsSearch: 131200,
  tasksSearch: 190001,
  settings: 121701, // users/roles admin
  userSearch: 121701,
  userCreate: 121702,
  userUpdate: 121703,
  userDelete: 121704,
  roleSearch: 122001,
  roleCreate: 122002,
  roleUpdate: 122003,
  roleDelete: 122004,
  roleDuplicate: 122005,
} as const

export type RightName = keyof typeof RIGHTS
export type RightCode = (typeof RIGHTS)[RightName]
