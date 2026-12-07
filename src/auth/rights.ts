/**
 * Permission codes checked against `user.rights` (from /api/core/users/current_user/).
 *
 * ⚠️ These are the openIMIS 25.04 module defaults. Each backend module can
 * override them in its module configuration, so confirm against the KÉ NON
 * dev server before go-live. Everything that checks a right goes through this
 * file, so a change here is enough.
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
  pepSearch: 210001,
  schoolAttendanceSearch: 211001,
  ticketSearch: 127000,
  ticketCreate: 127001,
  payrollSearch: 202001,
  paymentCycleSearch: 200001,
  invoiceSearch: 155101,
  reportsSearch: 131200,
  tasksSearch: 190001,
  settings: 121701, // users/roles admin
} as const

export type RightName = keyof typeof RIGHTS
export type RightCode = (typeof RIGHTS)[RightName]
