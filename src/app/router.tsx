import type { ReactNode } from 'react'
import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import type { RightName } from '../auth/rights'
import { AppShell } from '../layout/AppShell'
import { Spinner } from '../ui/states'
import { LoginPage } from '../features/auth/LoginPage'
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage'
import { SetPasswordPage } from '../features/auth/SetPasswordPage'
import { CoordinationFormPage } from '../features/settings/CoordinationFormPage'
import { TaskGroupFormPage } from '../features/settings/TaskGroupFormPage'
import { TaskDetailPage } from '../features/tasks/TaskDetailPage'
import { useListUploadAccess } from '../features/payrolls/useListUploadAccess'
import { PayrollListUploadPage } from '../features/payrolls/PayrollListUploadPage'
import { HomePage } from '../features/home/HomePage'
import { IndividualsListPage } from '../features/individuals/IndividualsListPage'
import { IndividualDetailPage } from '../features/individuals/IndividualDetailPage'
import { IndividualFormPage } from '../features/individuals/IndividualFormPage'
import { GroupsListPage } from '../features/groups/GroupsListPage'
import { GroupDetailPage } from '../features/groups/GroupDetailPage'
import { ProfilePage } from '../features/profile/ProfilePage'
import { BenefitPlanDetailPage } from '../features/benefitPlans/BenefitPlanDetailPage'
import { BenefitPlansListPage } from '../features/benefitPlans/BenefitPlansListPage'
import { GrievanceDetailPage } from '../features/grievances/GrievanceDetailPage'
import { GrievancePrintPage } from '../features/grievances/GrievancePrintPage'
import { GrievanceFormPage } from '../features/grievances/GrievanceFormPage'
import { GrievancesListPage } from '../features/grievances/GrievancesListPage'
import { PayrollDetailPage } from '../features/payrolls/PayrollDetailPage'
import { BenefitPlanFormPage } from '../features/benefitPlans/BenefitPlanFormPage'
import { PayrollFormPage } from '../features/payrolls/PayrollFormPage'
import { PayrollsListPage } from '../features/payrolls/PayrollsListPage'
import { TransferDetailPage } from '../features/transfers/TransferDetailPage'
import { PaymentCyclesPage } from '../features/payrolls/PaymentCyclesPage'
import { TasksPage } from '../features/tasks/TasksPage'
import { TransfersPage } from '../features/transfers/TransfersPage'
import { SessionsPage } from '../features/pep/SessionsPage'
import { PlanSessionPage } from '../features/pep/PlanSessionPage'
import { AttendancePage } from '../features/pep/AttendancePage'
import { ExecutionPage, SupervisionPage } from '../features/pep/SessionToolPages'
import { SessionDetailPage } from '../features/pep/SessionDetailPage'
import { FamilyGroupsPage } from '../features/pep/FamilyGroupsPage'
import { FamilyGroupDetailPage } from '../features/pep/FamilyGroupDetailPage'
import { ReferralsPage } from '../features/pep/ReferralsPage'
import { ReportsPage as PepReportsPage } from '../features/pep/ReportsPage'
import { AttendanceListPage, ExecutionListPage, SupervisionListPage } from '../features/pep/PepToolLists'
import { SchoolAttendancePage } from '../features/school/SchoolAttendancePage'
import { AttendanceFormPage } from '../features/school/AttendanceFormPage'
import { StudentsPage } from '../features/school/StudentsPage'
import { StudentFormPage } from '../features/school/StudentFormPage'
import { ReportsPage } from '../features/reports/ReportsPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { SettingsListPage } from '../features/settings/SettingsListPage'
import { RolesPage } from '../features/roles/RolesPage'
import { ImportsPage } from '../features/imports/ImportsPage'
import { RoleFormPage } from '../features/roles/RoleFormPage'
import { UsersPage } from '../features/roles/UsersPage'
import { UserFormPage } from '../features/roles/UserFormPage'
import { ComingSoonPage, ForbiddenPage, NotFoundPage } from '../features/common/ComingSoonPage'
import { NAV } from './nav'

function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <Spinner />
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}

function UploadListGuard({ children }: { children: ReactNode }) {
  const { allowed, loading } = useListUploadAccess()
  if (loading) return <Spinner />
  return allowed ? <>{children}</> : <ForbiddenPage />
}

function Guard({ right, children }: { right: RightName; children: ReactNode }) {
  const { can } = useAuth()
  return can(right) ? <>{children}</> : <ForbiddenPage />
}

const BUILT = new Set(['home', 'individuals', 'groups', 'benefitPlans', 'grievances', 'payrolls', 'paymentCycles', 'tasks', 'transfers', 'pep', 'school', 'reports', 'settings'])
const placeholders = NAV.filter((n) => !BUILT.has(n.key)).flatMap((n) => [
  { path: n.path, element: n.right ? <Guard right={n.right}><ComingSoonPage title={n.label} section={n.section && `nav.section.${n.section}`} /></Guard> : <ComingSoonPage title={n.label} /> },
  ...(n.children ?? []).filter((c) => c.path !== n.path).map((c) => ({
    path: c.path,
    element: <Guard right={n.right!}><ComingSoonPage title={c.label} section={n.label} /></Guard>,
  })),
])

export const routes = [
  { path: '/login', element: <LoginPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/set-password', element: <SetPasswordPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: '/grievances/:id/print', element: <Guard right="ticketSearch"><GrievancePrintPage /></Guard> },
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/individuals', element: <Guard right="individualSearch"><IndividualsListPage /></Guard> },
          { path: '/individuals/new', element: <Guard right="individualCreate"><IndividualFormPage /></Guard> },
          { path: '/individuals/:id', element: <Guard right="individualSearch"><IndividualDetailPage /></Guard> },
          { path: '/individuals/:id/edit', element: <Guard right="individualUpdate"><IndividualFormPage /></Guard> },
          { path: '/groups', element: <Guard right="groupSearch"><GroupsListPage /></Guard> },
          { path: '/groups/:id', element: <Guard right="groupSearch"><GroupDetailPage /></Guard> },
          { path: '/benefit-plans', element: <Guard right="benefitPlanSearch"><BenefitPlansListPage /></Guard> },
          { path: '/grievances', element: <Guard right="ticketSearch"><GrievancesListPage /></Guard> },
          { path: '/grievances/new', element: <Guard right="ticketCreate"><GrievanceFormPage /></Guard> },
          { path: '/grievances/:id', element: <Guard right="ticketSearch"><GrievanceDetailPage /></Guard> },
          { path: '/payrolls/upload-list', element: <UploadListGuard><PayrollListUploadPage /></UploadListGuard> },
          { path: '/payrolls', element: <Guard right="payrollSearch"><PayrollsListPage /></Guard> },
          { path: '/payrolls/new', element: <Guard right="payrollCreate"><PayrollFormPage /></Guard> },
          { path: '/payrolls/:id', element: <Guard right="payrollSearch"><PayrollDetailPage /></Guard> },
          { path: '/payment-cycles', element: <Guard right="paymentCycleSearch"><PaymentCyclesPage /></Guard> },
          { path: '/transfers', element: <Guard right="invoiceSearch"><TransfersPage /></Guard> },
          { path: '/transfers/bills/:id', element: <Guard right="invoiceSearch"><TransferDetailPage key="bill" kind="bill" /></Guard> },
          { path: '/transfers/invoices/:id', element: <Guard right="invoiceSearch"><TransferDetailPage key="invoice" kind="invoice" /></Guard> },
          { path: '/pep/sessions', element: <Guard right="pepSearch"><SessionsPage /></Guard> },
          { path: '/pep/sessions/new', element: <Guard right="pepSessionCreate"><PlanSessionPage /></Guard> },
          { path: '/pep/sessions/:id/attendance', element: <Guard right="pepAttendance"><AttendancePage /></Guard> },
          { path: '/pep/sessions/:id/execution', element: <Guard right="pepExecution"><ExecutionPage /></Guard> },
          { path: '/pep/sessions/:id/supervision', element: <Guard right="pepSupervision"><SupervisionPage /></Guard> },
          { path: '/pep/sessions/:id', element: <Guard right="pepSearch"><SessionDetailPage /></Guard> },
          { path: '/pep/family-groups', element: <Guard right="pepSearch"><FamilyGroupsPage /></Guard> },
          { path: '/pep/family-groups/:codigo', element: <Guard right="pepSearch"><FamilyGroupDetailPage /></Guard> },
          { path: '/pep/referrals', element: <Guard right="pepSearch"><ReferralsPage /></Guard> },
          { path: '/pep/reports', element: <Guard right="pepSearch"><PepReportsPage /></Guard> },
          { path: '/pep/attendance', element: <Guard right="pepSearch"><AttendanceListPage /></Guard> },
          { path: '/pep/executions', element: <Guard right="pepSearch"><ExecutionListPage /></Guard> },
          { path: '/pep/supervisions', element: <Guard right="pepSearch"><SupervisionListPage /></Guard> },
          { path: '/pep/district-reports', element: <Guard right="pepSearch"><PepReportsPage key="district" fixed="district" /></Guard> },
          { path: '/pep/meetings', element: <Guard right="pepSearch"><PepReportsPage key="meetings" fixed="meetings" /></Guard> },
          { path: '/pep/supervision-reports', element: <Guard right="pepSearch"><PepReportsPage key="supervision" fixed="supervision" /></Guard> },
          { path: '/school-attendance', element: <Guard right="schoolAttendanceSearch"><SchoolAttendancePage /></Guard> },
          { path: '/school-attendance/new', element: <Guard right="schoolManage"><AttendanceFormPage key="new" mode="new" /></Guard> },
          { path: '/school-attendance/:id', element: <Guard right="schoolAttendanceSearch"><AttendanceFormPage key="view" mode="view" /></Guard> },
          { path: '/school-attendance/:id/edit', element: <Guard right="schoolManage"><AttendanceFormPage key="edit" mode="edit" /></Guard> },
          { path: '/school/students', element: <Guard right="schoolAttendanceSearch"><StudentsPage /></Guard> },
          { path: '/school/students/new', element: <Guard right="schoolManage"><StudentFormPage key="new" mode="new" /></Guard> },
          { path: '/school/students/:id', element: <Guard right="schoolAttendanceSearch"><StudentFormPage key="view" mode="view" /></Guard> },
          { path: '/school/students/:id/edit', element: <Guard right="schoolManage"><StudentFormPage key="edit" mode="edit" /></Guard> },
          { path: '/reports', element: <Guard right="reportsSearch"><ReportsPage /></Guard> },
          { path: '/settings', element: <Guard right="settings"><SettingsPage /></Guard> },
          { path: '/imports', element: <Guard right="individualSearch"><ImportsPage /></Guard> },
          { path: '/settings/users', element: <Guard right="userSearch"><UsersPage /></Guard> },
          { path: '/settings/users/new', element: <Guard right="userCreate"><UserFormPage key="new" /></Guard> },
          { path: '/settings/users/:id', element: <Guard right="userSearch"><UserFormPage key="edit" /></Guard> },
          { path: '/settings/roles', element: <Guard right="roleSearch"><RolesPage /></Guard> },
          { path: '/settings/roles/new', element: <Guard right="roleSearch"><RoleFormPage key="new" /></Guard> },
          { path: '/settings/roles/:uuid', element: <Guard right="roleSearch"><RoleFormPage key="view" view /></Guard> },
          { path: '/settings/roles/:uuid/edit', element: <Guard right="roleUpdate"><RoleFormPage key="edit" /></Guard> },
          { path: '/settings/taskGroups/new', element: <Guard right="taskGroupManage"><TaskGroupFormPage key="new" mode="new" /></Guard> },
          { path: '/settings/taskGroups/:id', element: <Guard right="settings"><TaskGroupFormPage key="view" mode="view" /></Guard> },
          { path: '/settings/taskGroups/:id/edit', element: <Guard right="taskGroupManage"><TaskGroupFormPage key="edit" mode="edit" /></Guard> },
          { path: '/settings/districtCoordinations/new', element: <Guard right="districtCoordination"><CoordinationFormPage key="new" mode="new" /></Guard> },
          { path: '/settings/districtCoordinations/:id', element: <Guard right="settings"><CoordinationFormPage key="view" mode="view" /></Guard> },
          { path: '/settings/districtCoordinations/:id/edit', element: <Guard right="districtCoordination"><CoordinationFormPage key="edit" mode="edit" /></Guard> },
          { path: '/settings/:kind', element: <Guard right="settings"><SettingsListPage /></Guard> },
          { path: '/tasks', element: <Guard right="tasksSearch"><TasksPage /></Guard> },
          { path: '/tasks/:id', element: <Guard right="tasksSearch"><TaskDetailPage /></Guard> },
          { path: '/benefit-plans/new', element: <Guard right="benefitPlanCreate"><BenefitPlanFormPage /></Guard> },
          { path: '/benefit-plans/:id/edit', element: <Guard right="benefitPlanUpdate"><BenefitPlanFormPage /></Guard> },
          { path: '/benefit-plans/:id', element: <Guard right="benefitPlanSearch"><BenefitPlanDetailPage /></Guard> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/profile/password', element: <ProfilePage focusPassword /> },
          ...placeholders,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]

export const createRouter = () => createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.replace(/\/$/, '') })
