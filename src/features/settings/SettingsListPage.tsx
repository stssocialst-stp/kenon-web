import { useParams } from 'react-router'
import { NotFoundPage } from '../common/ComingSoonPage'
import { CATALOG_KINDS, CatalogPage } from './CatalogPage'
import { AttachmentTypesPage } from './AttachmentTypesPage'
import { PaymentPlansPage, PaymentPointsPage } from './PaymentPages'
import { TaskGroupsPage } from './TaskGroupsPage'
import { OpenSearchPage } from './OpenSearchPage'
import { ContractsPage } from './ContractsPage'
import { ApiImportPage } from './ApiImportPage'
import { LocationsPage } from './LocationsPage'
import { CoordinationsPage, GradesPage, SchoolsPage, SubjectsPage } from './EducationPages'

/** /settings/:kind — each settings list has its own screen. */
export function SettingsListPage() {
  const { kind } = useParams()
  if (kind === 'schools') return <SchoolsPage />
  if (kind === 'locations') return <LocationsPage />
  if (kind === 'apiImport') return <ApiImportPage />
  if (kind === 'contracts') return <ContractsPage />
  if (kind === 'opensearch') return <OpenSearchPage />
  if (kind === 'taskGroups') return <TaskGroupsPage />
  if (kind === 'paymentPoints') return <PaymentPointsPage />
  if (kind === 'paymentPlans') return <PaymentPlansPage />
  if (kind === 'subjects') return <SubjectsPage />
  if (kind === 'ticketAttachmentTypes') return <AttachmentTypesPage />
  if (kind === 'grades') return <GradesPage />
  if (kind === 'districtCoordinations') return <CoordinationsPage />
  if (CATALOG_KINDS.includes(kind ?? '')) return <CatalogPage kind={kind!} key={kind} />
  return <NotFoundPage />
}
