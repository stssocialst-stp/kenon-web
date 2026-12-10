/** The 13 areas of the sidebar, in the order of the redesign. Single source for menu, routes and breadcrumbs. */
import type { RightName } from '../auth/rights'
import type { IconName } from '../ui/icons'

export interface NavItem {
  key: string
  /** i18n key */
  label: string
  path: string
  icon: IconName
  right?: RightName
  section?: 'beneficiaries' | 'programmes' | 'payments' | 'analysis'
  children?: { key: string; label: string; path: string }[]
  /** Pinned to the bottom of the sidebar */
  footer?: boolean
}

export const NAV: NavItem[] = [
  { key: 'home', label: 'nav.home', path: '/', icon: 'home' },
  { key: 'tasks', label: 'nav.tasks', path: '/tasks', icon: 'tasks', right: 'tasksSearch' },
  { key: 'individuals', label: 'nav.individuals', path: '/individuals', icon: 'person', right: 'individualSearch', section: 'beneficiaries' },
  { key: 'groups', label: 'nav.groups', path: '/groups', icon: 'people', right: 'groupSearch', section: 'beneficiaries' },
  { key: 'benefitPlans', label: 'nav.benefitPlans', path: '/benefit-plans', icon: 'plan', right: 'benefitPlanSearch', section: 'programmes' },
  {
    key: 'pep', label: 'nav.pep', path: '/pep/sessions', icon: 'calendar', right: 'pepSearch', section: 'programmes',
    children: [
      { key: 'pepSessions', label: 'nav.pepSessions', path: '/pep/sessions' },
      { key: 'pepAttendance', label: 'nav.pepAttendance', path: '/pep/attendance' },
      { key: 'pepExecution', label: 'nav.pepExecution', path: '/pep/executions' },
      { key: 'pepSupervision', label: 'nav.pepSupervision', path: '/pep/supervisions' },
      { key: 'pepDistrictReports', label: 'nav.pepDistrictReports', path: '/pep/district-reports' },
      { key: 'pepMeetings', label: 'nav.pepMeetings', path: '/pep/meetings' },
      { key: 'pepSupervisionReports', label: 'nav.pepSupervisionReports', path: '/pep/supervision-reports' },
      { key: 'pepFamilyGroups', label: 'nav.pepFamilyGroups', path: '/pep/family-groups' },
      { key: 'pepReferrals', label: 'nav.pepReferrals', path: '/pep/referrals' },
    ],
  },
  {
    key: 'school', label: 'nav.school', path: '/school-attendance', icon: 'school', right: 'schoolAttendanceSearch', section: 'programmes',
    children: [
      { key: 'schoolAttendance', label: 'nav.schoolAttendance', path: '/school-attendance' },
      { key: 'schoolStudents', label: 'nav.schoolStudents', path: '/school/students' },
    ],
  },
  { key: 'grievances', label: 'nav.grievances', path: '/grievances', icon: 'chat', right: 'ticketSearch', section: 'programmes' },
  { key: 'payrolls', label: 'nav.payrolls', path: '/payrolls', icon: 'card', right: 'payrollSearch', section: 'payments' },
  { key: 'paymentCycles', label: 'nav.paymentCycles', path: '/payment-cycles', icon: 'cycle', right: 'paymentCycleSearch', section: 'payments' },
  { key: 'transfers', label: 'nav.transfers', path: '/transfers', icon: 'transfer', right: 'invoiceSearch', section: 'payments' },
  { key: 'reports', label: 'nav.reports', path: '/reports', icon: 'chart', right: 'reportsSearch', section: 'analysis' },
  { key: 'settings', label: 'nav.settings', path: '/settings', icon: 'settings', right: 'settings', footer: true },
]
