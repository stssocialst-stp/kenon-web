/**
 * Root resolvers executed against the REAL KÉ NON schema (schema/kenon.graphql).
 * Any query the app sends that does not exist in the backend fails here too.
 * Only the fields the frontend uses are implemented; unselected fields are never resolved.
 */
import { GraphQLError } from 'graphql'
import { currentUser, db, mockConfig, saveSession, USERS, type MockIndividual, type MockMutationLog } from './store'
import type { MockLocation } from './seed'
import { uploadStatus, WORKFLOWS, type MockRecon, type MockUpload } from './uploads'
import { MODULE_PERMISSIONS, type MockAdminUser, type MockRole } from './roles'

type Args = Record<string, unknown>
const relayId = (type: string, id: number | string) => btoa(`${type}:${id}`)
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// ---------------------------------------------------------------- auth helpers
const SCHOOL_READ = [159060, 159061, 159062, 159063]
function requireAnyRight(rights: number[]) {
  const u = currentUser()
  if (!u) throw new GraphQLError('Unauthorized')
  if (!db.session!.accessValid) throw new GraphQLError('Signature has expired')
  if (!rights.some((r) => u.rights.includes(r))) throw new GraphQLError('Unauthorized')
}
function requireRight(right?: number) {
  const u = currentUser()
  if (!u) throw new GraphQLError('Unauthorized')
  if (!db.session!.accessValid) throw new GraphQLError('Signature has expired')
  if (right && !u.rights.includes(right)) throw new GraphQLError('Unauthorized')
  return u
}

// ---------------------------------------------------------------- connections
function sortBy<T>(list: T[], orderBy: unknown, key: (item: T, field: string) => unknown): T[] {
  const fields = (Array.isArray(orderBy) ? orderBy : orderBy ? [orderBy] : []) as string[]
  if (!fields.length) return list
  return [...list].sort((a, b) => {
    for (const f of fields) {
      const desc = f.startsWith('-')
      const name = f.replace(/^-/, '').replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())
      const va = key(a, name), vb = key(b, name)
      const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va ?? '').localeCompare(String(vb ?? ''), 'pt')
      if (cmp) return desc ? -cmp : cmp
    }
    return 0
  })
}

const MAX_LIMIT = 100
function connection<T, N>(all: T[], args: Args, toNode: (t: T) => N) {
  const offset = Number(args.offset ?? 0)
  // Same as graphene-django with RELAY_CONNECTION_MAX_LIMIT = 100 on the server.
  if (args.first != null && Number(args.first) > MAX_LIMIT) throw new GraphQLError(`Requesting ${String(args.first)} records on the connection exceeds the \`first\` limit of ${MAX_LIMIT} records.`)
  const first = args.first == null ? Math.min(all.length, MAX_LIMIT) : Number(args.first)
  const slice = all.slice(offset, offset + first)
  return {
    totalCount: all.length,
    edgeCount: slice.length,
    pageInfo: { hasNextPage: offset + first < all.length, hasPreviousPage: offset > 0, startCursor: btoa(`arrayconnection:${offset}`), endCursor: btoa(`arrayconnection:${offset + slice.length - 1}`) },
    edges: slice.map((t, i) => ({ cursor: btoa(`arrayconnection:${offset + i}`), node: toNode(t) })),
  }
}

// ---------------------------------------------------------------- locations
const locById = (id: number | null) => (id == null ? null : db.locations.find((l) => l.legacyId === id) ?? null)
function locationNode(l: MockLocation | null): unknown {
  if (!l) return null
  return {
    id: relayId('LocationGQLType', l.legacyId),
    uuid: l.uuid,
    code: l.code,
    name: l.name,
    type: l.type,
    legacyId: l.legacyId,
    validityFrom: '2020-01-01T00:00:00',
    malePopulation: (l as { malePopulation?: number }).malePopulation ?? null, femalePopulation: (l as { femalePopulation?: number }).femalePopulation ?? null,
    otherPopulation: (l as { otherPopulation?: number }).otherPopulation ?? null, families: (l as { families?: number }).families ?? null,
    parent: () => locationNode(locById(l.parentId)),
  }
}
function ancestors(locationId: number | null): MockLocation[] {
  const out: MockLocation[] = []
  for (let l = locById(locationId); l; l = locById(l.parentId)) out.push(l)
  return out
}
function relayUuid(v: string) { try { const d = atob(v); const i = d.indexOf(':'); return i > 0 ? d.slice(i + 1) : v } catch { return v } }
function decodeLocationId(v: unknown): number | null {
  if (typeof v === 'number') return v
  if (typeof v !== 'string') return null
  if (/^\d+$/.test(v)) return Number(v)
  try { const n = atob(v).split(':').pop(); return n && /^\d+$/.test(n) ? Number(n) : null } catch { return null }
}

// ---------------------------------------------------------------- individuals
const ageOf = (dob: string) => {
  const d = new Date(dob + 'T00:00:00'), n = new Date()
  let a = n.getFullYear() - d.getFullYear()
  if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--
  return a
}
const userNode = (username: string) => ({ id: relayId('UserGQLType', db.adminUsers.find((u) => u.username === username)?.uuid ?? username), username })
const memberships = (individualId: string) => db.memberships.filter((m) => m.individualId === individualId && !m.isDeleted)

function individualNode(i: MockIndividual) {
  const ext = i.jsonExt as Record<string, unknown>
  const loc = ancestors(i.locationId)
  return {
    id: i.uuid,
    uuid: i.uuid,
    isDeleted: i.isDeleted,
    version: i.version,
    dateCreated: i.dateCreated,
    dateUpdated: i.dateUpdated,
    userCreated: userNode(i.userCreated),
    userUpdated: userNode(i.userUpdated),
    firstName: i.firstName,
    lastName: i.lastName,
    dob: i.dob,
    nib: i.nib,
    jsonExt: JSON.stringify(ext),
    sexo: ext.sexo ?? null,
    vulgo: ext.vulgo ?? null,
    numDocId: ext.num_doc_id ?? null,
    contactoTelefonico: ext.contacto_telefonico ?? null,
    distrito: (typeof ext.distrito === 'string' ? ext.distrito : null) ?? loc.find((l) => l.type === 'D')?.name ?? null,
    location: locationNode(locById(i.locationId)),
    groupindividuals: (args: Args) => connection(memberships(i.uuid), args, membershipNode),
  }
}

function matchesLocation(locationId: number | null, parentUuid: unknown) {
  if (!parentUuid) return true
  return ancestors(locationId).some((l) => l.uuid === parentUuid)
}

function filterIndividuals(args: Args) {
  let list = db.individuals.filter((i) => (args.isDeleted === undefined || args.isDeleted === null ? !i.isDeleted : i.isDeleted === args.isDeleted))
  if (args.id) list = list.filter((i) => i.uuid === args.id)
  if (args.clientMutationId) list = db.individuals.filter((i) => i.clientMutationId === args.clientMutationId)
  if (args.search) {
    const q = norm(String(args.search))
    list = list.filter((i) => {
      const e = i.jsonExt as Record<string, unknown>
      return [i.firstName, i.lastName, `${i.firstName} ${i.lastName}`, e.vulgo, e.num_doc_id].some((v) => v && norm(String(v)).includes(q))
    })
  }
  if (args.sex) list = list.filter((i) => (i.jsonExt as Record<string, unknown>).sexo === args.sex)
  if (args.isChild) list = list.filter((i) => ageOf(i.dob) < 18)
  if (args.isIdProblem) list = list.filter((i) => !(i.jsonExt as Record<string, unknown>).num_doc_id)
  if (args.parentLocation) list = list.filter((i) => matchesLocation(i.locationId, args.parentLocation))
  if (args.lastName_Iexact) list = list.filter((i) => norm(i.lastName) === norm(String(args.lastName_Iexact)))
  if (args.dob) list = list.filter((i) => i.dob === args.dob)
  if (args.groupId) list = list.filter((i) => memberships(i.uuid).some((m) => m.groupId === args.groupId))
  return sortBy(list, args.orderBy, (i, f) => (f === 'dob' ? i.dob : (i as unknown as Record<string, unknown>)[f]))
}

// ---------------------------------------------------------------- groups
/** Demote the current head (to OTHER_RELATIVE) so `individualId` can take the role. */
const setHead = (groupId: string, individualId: string) => {
  if (db.memberships.some((m) => m.individualId === individualId && m.role === 'HEAD' && !m.isDeleted && m.groupId !== groupId)) throw new Error('Esta pessoa já é chefe de outro agregado.')
  db.memberships.filter((m) => m.groupId === groupId && m.role === 'HEAD' && !m.isDeleted).forEach((m) => { m.role = 'OTHER_RELATIVE' as typeof m.role })
}
const groupById = (uuid: string) => db.groups.find((g) => g.uuid === uuid)
const headOf = (groupId: string) => {
  const m = db.memberships.find((x) => x.groupId === groupId && x.role === 'HEAD' && !x.isDeleted)
  return m ? db.individuals.find((i) => i.uuid === m.individualId && !i.isDeleted) ?? null : null
}
function groupNode(g: (typeof db.groups)[number]) {
  const head = headOf(g.uuid)
  return {
    id: g.uuid,
    uuid: g.uuid,
    code: g.code,
    isDeleted: g.isDeleted,
    version: 1,
    dateCreated: g.dateCreated,
    dateUpdated: g.dateUpdated,
    jsonExt: JSON.stringify(g.jsonExt),
    location: locationNode(locById(g.locationId)),
    head: head ? individualNode(head) : null,
    groupindividuals: (args: Args) => connection(db.memberships.filter((m) => m.groupId === g.uuid && !m.isDeleted), args, membershipNode),
  }
}
function membershipNode(m: (typeof db.memberships)[number]) {
  const g = groupById(m.groupId)!
  const ind = db.individuals.find((i) => i.uuid === m.individualId)!
  return {
    id: m.uuid,
    uuid: m.uuid,
    role: m.role,
    recipientType: m.recipientType,
    jsonExt: JSON.stringify(m.jsonExt),
    isDeleted: m.isDeleted,
    group: () => groupNode(g),
    individual: () => individualNode(ind),
  }
}

// ---------------------------------------------------------------- benefit plans
type Plan = (typeof db.benefitPlans)[number]
type Ben = (typeof db.beneficiaries)[number]
const dt = (v: unknown) => (v == null ? null : String(v).slice(0, 19).replace(' ', 'T'))
function filterPlans(args: Args) {
  let list = db.benefitPlans.filter((p) => !p.isDeleted)
  if (args.id) list = list.filter((p) => p.uuid === args.id)
  if (args.clientMutationId) list = db.benefitPlans.filter((p) => p.clientMutationId === args.clientMutationId)
  if (args.search) { const q = norm(String(args.search)); list = list.filter((p) => norm(p.code).includes(q) || norm(p.name).includes(q)) }
  if (args.code) list = list.filter((p) => p.code === args.code)
  if (args.type) list = list.filter((p) => p.type === args.type)
  const cmp: [string, (p: Plan) => string | null, (a: string, b: string) => boolean][] = [
    ['dateValidFrom_Gte', (p) => p.dateValidFrom, (a, b) => a >= b],
    ['dateValidFrom_Lte', (p) => p.dateValidFrom, (a, b) => a <= b],
    ['dateValidFrom_Gt', (p) => p.dateValidFrom, (a, b) => a > b],
    ['dateValidTo_Gte', (p) => p.dateValidTo, (a, b) => a >= b],
    ['dateValidTo_Lte', (p) => p.dateValidTo, (a, b) => a <= b],
    ['dateValidTo_Lt', (p) => p.dateValidTo, (a, b) => a < b],
  ]
  for (const [arg, get, test] of cmp) {
    const v = dt(args[arg])
    if (v) list = list.filter((p) => { const x = get(p); return x != null && test(x, v) })
  }
  return list
}
function filterBeneficiaries(args: Args, kind: 'GROUP' | 'INDIVIDUAL') {
  let list = db.beneficiaries.filter((b) => !b.isDeleted && db.benefitPlans.find((p) => p.uuid === b.planId)?.type === kind)
  if (args.benefitPlan_Id) list = list.filter((b) => b.planId === args.benefitPlan_Id)
  if (args.status) list = list.filter((b) => b.status === args.status)
  if (kind === 'GROUP') {
    if (args.group_Id) list = list.filter((b) => b.subjectId === args.group_Id)
    if (args.group_Code_Icontains) { const q = norm(String(args.group_Code_Icontains)); list = list.filter((b) => norm(groupById(b.subjectId)?.code ?? '').includes(q)) }
    if (args.parentLocation) list = list.filter((b) => matchesLocation(groupById(b.subjectId)?.locationId ?? null, args.parentLocation))
    return sortBy(list, args.orderBy, (b) => groupById(b.subjectId)?.code)
  }
  const ind = (b: Ben) => db.individuals.find((i) => i.uuid === b.subjectId)
  if (args.individual_Id) list = list.filter((b) => b.subjectId === args.individual_Id)
  if (args.individual_LastName_Icontains) { const q = norm(String(args.individual_LastName_Icontains)); list = list.filter((b) => norm(ind(b)?.lastName ?? '').includes(q)) }
  if (args.parentLocation) list = list.filter((b) => matchesLocation(ind(b)?.locationId ?? null, args.parentLocation))
  return sortBy(list, args.orderBy, (b) => ind(b)?.lastName)
}
function planNode(p: Plan): Record<string, unknown> {
  return {
    ...p,
    id: p.uuid,
    jsonExt: '{}',
    beneficiaryDataSchema: '{}',
    hasPaymentPlans: p.code.startsWith('PFV'),
    userUpdated: userNode(p.userUpdated),
    userCreated: userNode('admin'),
    beneficiarySet: (args: Args) => connection(filterBeneficiaries({ ...args, benefitPlan_Id: p.uuid }, 'INDIVIDUAL'), args, beneficiaryNode),
    groupbeneficiarySet: (args: Args) => connection(filterBeneficiaries({ ...args, benefitPlan_Id: p.uuid }, 'GROUP'), args, beneficiaryNode),
  }
}
function checkCapacity(planId: string, adding: number) {
  const p = db.benefitPlans.find((x) => x.uuid === planId)!
  const active = db.beneficiaries.filter((b) => b.planId === planId && !b.isDeleted && b.status === 'ACTIVE').length
  if (p.maxBeneficiaries != null && active + adding > p.maxBeneficiaries) throw new Error(`O plano ${p.code} já tem ${active} de ${p.maxBeneficiaries} beneficiários ativos.`)
}
function addBeneficiary(input: Args, kind: 'GROUP' | 'INDIVIDUAL', subjectId: string) {
  if (!currentUser()?.rights.includes(170002)) throw new Error('Sem permissão para adicionar beneficiários.')
  const p = db.benefitPlans.find((x) => x.uuid === input.benefitPlanId && !x.isDeleted)
  if (!p) throw new Error('Plano não encontrado.')
  if (p.type !== kind) throw new Error(kind === 'GROUP' ? 'Este plano é para indivíduos.' : 'Este plano é para agregados.')
  const exists = kind === 'GROUP' ? !!groupById(subjectId) : db.individuals.some((i) => i.uuid === subjectId && !i.isDeleted)
  if (!exists) throw new Error(kind === 'GROUP' ? 'Agregado não encontrado.' : 'Indivíduo não encontrado.')
  if (db.beneficiaries.some((b) => b.planId === p.uuid && b.subjectId === subjectId && !b.isDeleted)) throw new Error('Já é beneficiário deste plano.')
  const status = String(input.status ?? 'POTENTIAL') as Ben['status']
  if (status === 'ACTIVE') checkCapacity(p.uuid, 1)
  db.beneficiaries.push({ uuid: crypto.randomUUID(), planId: p.uuid, subjectId, status, dateValidFrom: String(input.dateValidFrom ?? new Date().toISOString().slice(0, 10)), isDeleted: false })
}
function changeBeneficiary(input: Args) {
  if (!currentUser()?.rights.includes(170003)) throw new Error('Sem permissão para alterar beneficiários.')
  const b = db.beneficiaries.find((x) => x.uuid === input.id && !x.isDeleted)
  if (!b) throw new Error('Beneficiário não encontrado.')
  const status = String(input.status) as Ben['status']
  if (status === 'ACTIVE' && b.status !== 'ACTIVE') checkCapacity(b.planId, 1)
  b.status = status
  if (input.dateValidFrom) b.dateValidFrom = String(input.dateValidFrom)
}

function beneficiaryNode(b: Ben) {
  const p = db.benefitPlans.find((x) => x.uuid === b.planId)!
  const base = { id: b.uuid, uuid: b.uuid, status: b.status, dateValidFrom: b.dateValidFrom, dateValidTo: null, isDeleted: false, version: 1, jsonExt: '{}', isEligible: true, benefitPlan: () => planNode(p) }
  if (p.type === 'GROUP') return { ...base, group: () => groupNode(groupById(b.subjectId)!) }
  return { ...base, individual: () => individualNode(db.individuals.find((i) => i.uuid === b.subjectId)!) }
}

// ---------------------------------------------------------------- grievances
type Ticket = (typeof db.tickets)[number]
const lookupNode = (l: { uuid: string; codigo: string; nome: string; ordem: number } | undefined) =>
  l ? { descricao: null, ...l, id: l.uuid, ativo: (l as { ativo?: boolean }).ativo ?? true, validityFrom: '2024-01-01T00:00:00', parent: null } : null
const findLookup = (list: { uuid: string; codigo: string; nome: string; ordem: number }[], id: unknown) => list.find((l) => l.uuid === id)
function ticketNode(t: Ticket) {
  const reporter = t.reporterId ? db.individuals.find((i) => i.uuid === t.reporterId) : undefined
  return {
    ...t,
    id: t.uuid,
    jsonExt: '{}',
    priority: lookupNode(findLookup(db.ticketPriorities, t.priorityId)),
    category: (() => { const c = db.ticketCategories.find((l) => l.uuid === t.categoryId); return c ? { ...lookupNode(c), parent: c.parentId ? lookupNode(db.ticketCategories.find((x) => x.uuid === c.parentId)) : null } : null })(),
    channel: lookupNode(findLookup(db.ticketChannels, t.channelId)),
    flags: lookupNode(TICKET_FLAGS.find((f) => f.uuid === t.flagsId) as never),
    attendingStaff: t.attendingStaff ? userNode(t.attendingStaff) : null,
    userCreated: userNode(t.userCreated),
    userUpdated: userNode(t.userCreated),
    reporterTypeName: reporter ? 'individual' : null,
    reporterFirstName: reporter?.firstName ?? null,
    reporterLastName: reporter?.lastName ?? null,
    reporterDistrict: reporter ? locationNode(ancestors(reporter.locationId).find((l) => l.type === 'D') ?? null) : t.reporterDistrictId ? locationNode(db.locations.find((l) => relayId('LocationGQLType', l.legacyId) === t.reporterDistrictId) ?? null) : null,
    reporterLocality: t.reporterLocality ?? null,
    reporterIdNumber: reporter ? ((reporter.jsonExt as Record<string, unknown>).num_doc_id as string | null) ?? null : t.reporterIdNumber ?? null,
    reporterGender: t.reporterGender ?? null,
    reporterDob: t.reporterDob ?? reporter?.dob ?? null,
    reporterOtherContact: t.reporterOtherContact ?? null,
    reporterNia: reporter ? ((reporter.jsonExt as Record<string, unknown>).agregado_id as string | null) ?? null : null,
    functionalArea: t.functionalAreaId ? (() => { const r = db.roles.find((x) => btoa(`RoleGQLType:${x.legacyId}`) === t.functionalAreaId); return r ? roleNode(r) : null })() : null,
    admittedBy: t.admittedBy ? userNode(t.admittedBy) : null,
    resolvedBy: t.resolvedBy ? userNode(t.resolvedBy) : null,
    involvedParties: (a: Args) => connection(TICKET_INVOLVED.filter((ip) => (t.involvedPartyIds ?? []).includes(ip.uuid)), a, lookupNode as never),
    attachmentsCount: ATTACHMENTS.filter((a) => a.ticketId === t.uuid && !a.deleted).length,
    attachments: (args: Args) => connection(ATTACHMENTS.filter((x) => x.ticketId === t.uuid && !x.deleted && (!args.id || x.id === relayUuid(String(args.id)))), args, (x) => ({ ...x, predefinedType: { id: '1', ticketAttachmentType: x.type }, validityFrom: x.date })),
  }
}
function ticketInput(input: Args): Partial<Ticket> {
  // Same rule as grievance_social_protection validate_resolution: "days,hours".
  if (input.resolution && !/^\d{1,2},\d{1,2}$/.test(String(input.resolution))) throw new Error('validations.TicketValidation.validate_resolution.invalid_format')
  if (input.reporterType && !['User', 'Individual'].includes(String(input.reporterType))) throw new Error('validations.TicketValidation.invalid_reporter_type')
  const out: Partial<Ticket> = {}
  const keys = ['title', 'description', 'status', 'resolution', 'priorityId', 'categoryId', 'channelId', 'flagsId', 'reporterId', 'reporterName', 'reporterPhone', 'reporterDob', 'reporterGender', 'reporterDistrictId', 'reporterLocality', 'reporterIdNumber', 'reporterOtherContact', 'isAnonymous', 'involvesChildren', 'dateOfIncident', 'dueDate'] as const
  for (const k of keys) if (k in input) (out as Record<string, unknown>)[k] = input[k] ?? null
  if ('attendingStaffId' in input) {
    const u = input.attendingStaffId ? db.adminUsers.find((x) => x.uuid === input.attendingStaffId) : null
    if (input.attendingStaffId && !u) throw new Error('Utilizador não encontrado.')
    out.attendingStaff = u?.username ?? null
  }
  return out
}

// ---------------------------------------------------------------- payments and tasks
type Payroll = (typeof db.payrolls)[number]
const cycleNode = (c: (typeof db.paymentCycles)[number] | undefined) => (c ? { ...c, id: c.uuid, isDeleted: false, version: 1, jsonExt: '{}', dateUpdated: c.dateCreated } : null)
function payrollSummary(pr: Payroll) {
  const list = db.benefits.filter((b) => b.payrollId === pr.uuid)
  const n = (st: string[]) => list.filter((b) => st.includes(b.status)).length
  const skip = (r: string) => list.filter((b) => b.status === 'ACCEPTED' && b.jsonExt?.bistp_skip_reason === r).length
  return { total: list.length, reconciled: n(['RECONCILED']), rejected: n(['REJECTED']), pending: n(['APPROVE_FOR_PAYMENT']), skippedNib: skip('nib_ausente'), sendFailed: skip('batch_falhou') }
}
function payrollNode(pr: Payroll) {
  const plan = db.benefitPlans.find((p) => p.uuid === pr.planId)!
  return {
    ...pr,
    id: pr.uuid,
    jsonExt: '{}',
    dateUpdated: pr.dateCreated,
    dateValidFrom: pr.dateCreated,
    dateValidTo: null,
    userCreated: userNode(pr.userCreated),
    benefitPlanNameCode: `${plan.code} - ${plan.name}`,
    paymentCycle: cycleNode(db.paymentCycles.find((c) => c.uuid === pr.cycleId)),
    paymentPlan: { id: `pp-${plan.uuid}`, code: plan.code, name: plan.name },
    paymentPoint: pr.paymentPoint ? { id: `pt-${pr.paymentPoint}`, name: pr.paymentPoint, location: locationNode(db.locations.find((l) => l.type === 'D') ?? null) } : null,
    bistpSummary: () => payrollSummary(pr),
  }
}
function benefitNode(b: (typeof db.benefits)[number]) {
  return { ...b, id: b.uuid, jsonExt: JSON.stringify(b.jsonExt ?? {}), individual: () => individualNode(db.individuals.find((i) => i.uuid === b.individualId)!) }
}
function taskNode(tk: (typeof db.tasks)[number]) {
  return { ...tk, id: tk.uuid, isDeleted: false, version: 1, businessStatus: JSON.stringify(tk.businessStatus), businessData: JSON.stringify(tk.businessData), data: '{}', userCreated: userNode(tk.userCreated), taskGroup: (() => { const g = taskGroups().find((x) => !x.isDeleted && x.sources.includes(tk.source)) ?? taskGroups()[0]; return { id: g.id, uuid: g.id, code: g.code } })() }
}
function reconNode(r: MockRecon) {
  const age = Date.now() - r.createdAt
  const status = age < 1500 ? 'TRIGGERED' : age < 3500 ? 'IN_PROGRESS' : r.fatal || r.reconciled === 0 ? 'FAIL' : r.errors.length ? 'PARTIAL_SUCCESS' : 'SUCCESS'
  const done = status !== 'TRIGGERED' && status !== 'IN_PROGRESS'
  return {
    id: r.uuid, uuid: r.uuid, fileName: r.fileName, status, dateCreated: new Date(r.createdAt).toISOString().slice(0, 19), userCreated: { username: r.username },
    error: JSON.stringify(r.fatal ? { error: r.fatal } : done && r.errors.length ? { invalid_rows: r.errors.length, errors: r.errors.slice(0, 20) } : {}),
    jsonExt: JSON.stringify(done ? { rows: r.rows, reconciled: r.reconciled } : {}), isDeleted: false, version: 1,
  }
}
function setPayrollStatus(ids: unknown, from: string[], to: Payroll['status']) {
  for (const id of (Array.isArray(ids) ? ids : []) as string[]) {
    const pr = db.payrolls.find((p) => p.uuid === id)
    if (!pr) throw new Error(`Folha ${id} não encontrada.`)
    if (!from.includes(pr.status)) throw new Error(`A folha “${pr.name}” não está no estado certo para esta ação.`)
    pr.status = to
    for (const b of db.benefits.filter((x) => x.payrollId === pr.uuid)) {
      if (to === 'REJECTED') b.status = 'REJECTED'
      if (to === 'APPROVE_FOR_PAYMENT' && b.status === 'ACCEPTED') b.status = 'APPROVE_FOR_PAYMENT'
      if (to === 'RECONCILED' && b.status === 'APPROVE_FOR_PAYMENT') { b.status = 'RECONCILED'; b.paymentDate = new Date().toISOString().slice(0, 10) }
    }
  }
}

// ---------------------------------------------------------------- invoices and bills
function payInvoice(kind: 'invoice' | 'bill', id: string, input: Args) {
  if (!currentUser()?.rights.includes(kind === 'invoice' ? 155202 : 156202)) throw new Error('Sem permissão para registar pagamentos.')
  const inv = db.invoices.find((i) => i.kind === kind && i.uuid === id)
  if (!inv) throw new Error(kind === 'invoice' ? 'Fatura não encontrada.' : 'Transferência não encontrada.')
  if (![1, 6].includes(inv.status)) throw new Error(`${inv.code} não está por pagar.`)
  const paid = Number(input.amountReceived ?? input.amountPayed ?? 0)
  if (!(paid > 0)) throw new Error('O valor recebido tem de ser maior que zero.')
  if (paid + 0.005 < Number(inv.amountTotal)) throw new Error(`Valor recebido (${paid}) abaixo do total (${inv.amountTotal}). Pagamentos parciais ficam por pagar.`)
  inv.status = 2
  inv.datePayed = String(input.datePayment ?? new Date().toISOString().slice(0, 10))
  const x = inv as typeof inv & { payments?: Args[] }
  ;(x.payments ??= []).push({ id: crypto.randomUUID(), codeTp: null, codeExt: null, codeReceipt: input.codeReceipt ?? null, label: input.label ?? inv.code, status: 'A_1', amountPayed: String(input.amountPayed ?? paid), fees: String(input.fees ?? '0'), amountReceived: String(paid), datePayment: inv.datePayed, paymentOrigin: input.paymentOrigin ?? null })
  if (input.codeReceipt) inv.paymentReference = String(input.codeReceipt)
}

function deleteInvoices(kind: 'invoice' | 'bill', input: Args) {
  if (!currentUser()?.rights.includes(kind === 'invoice' ? 155004 : 156004)) throw new Error('Sem permissão para eliminar.')
  for (const id of (input.uuids as string[]) ?? []) {
    const inv = db.invoices.find((i) => i.kind === kind && i.uuid === id)
    if (!inv) throw new Error('Registo não encontrado.')
    if (inv.status === 2) throw new Error(`${inv.code} já está paga e não pode ser eliminada.`)
    ;(inv as typeof inv & { isDeleted?: boolean }).isDeleted = true
  }
}

function invoiceConnection(kind: 'invoice' | 'bill', args: Args) {
  let list = db.invoices.filter((i) => i.kind === kind && !(i as { isDeleted?: boolean }).isDeleted)
  if (args.id) list = list.filter((i) => i.uuid === relayUuid(String(args.id)))
  if (args.code_Icontains) { const q = norm(String(args.code_Icontains)); list = list.filter((i) => norm(i.code).includes(q)) }
  if (args.status) list = list.filter((i) => `A_${i.status}` === args.status)
  list = [...list].sort((a, b) => b.date.localeCompare(a.date))
  return connection(list, args, (i) => ({
    ...i, id: i.uuid, codeExt: null, currencyCode: 'STN', status: `A_${i.status}`,
    dateInvoice: i.date, dateBill: i.date, subject: JSON.stringify(i.subject), thirdparty: JSON.stringify(i.thirdparty),
    codeTp: null, currencyTpCode: 'STN', amountNet: i.amountTotal, amountDiscount: '0.00', taxAnalysis: null, note: null,
    terms: kind === 'bill' ? 'Transferência para pagamento aos beneficiários.' : 'Pagamento a 25 dias.',
    dateCreated: `${i.date}T09:00:00`, dateUpdated: `${i.datePayed ?? i.date}T09:00:00`, userCreated: { username: 'admin' }, userUpdated: { username: 'admin' },
    lineItems: (a: Args) => connection(lines(i), a, (l) => l), lineItemsBill: (a: Args) => connection(lines(i), a, (l) => l),
    payments: (a: Args) => connection(pays(i), a, (x) => x), paymentsBill: (a: Args) => connection(pays(i), a, (x) => x),
  }))
}
const lines = (i: (typeof db.invoices)[number]) => [{ id: `${i.uuid}-l1`, code: i.code + '-1', description: String((i.subject as { name?: string }).name ?? i.code), quantity: 1, unitPrice: i.amountTotal, discount: '0.00', deduction: '0.00', amountNet: i.amountTotal, amountTotal: i.amountTotal }]
const pays = (i: (typeof db.invoices)[number]) => {
  const own = (i as { payments?: Args[] }).payments
  if (own) return own
  return i.status === 2 ? [{ id: `${i.uuid}-p1`, codeTp: null, codeExt: null, codeReceipt: i.paymentReference, label: i.code, status: 'A_1', amountPayed: i.amountTotal, fees: '0.00', amountReceived: i.amountTotal, datePayment: i.datePayed, paymentOrigin: 'BISTP' }] : []
}

// ---------------------------------------------------------------- PEP+ and school attendance
const pepBase = { validityFrom: '2026-01-01T00:00:00', validityTo: null, legacyId: null }
const locNodeById = (id: number | null) => locationNode(locById(id))
function moduloNode(m: (typeof db.modulosPep)[number] | undefined) { return m ? { ...pepBase, ativo: true, descricao: null, duracaoSemanas: 2, ...m, id: m.uuid } : null }
function grupoNode(g: (typeof db.gruposFamiliares)[number] | undefined) {
  if (!g) return null
  return { ...pepBase, ...g, id: g.uuid, distrito: locNodeById(g.distritoId), localidade: locNodeById(g.localidadeId), sessaopepSet: (args: Args) => connection(db.sessoesPep.filter((x) => x.grupoId === g.uuid), args, sessaoNode) }
}
/** Execution/supervision records created in this browser session (seeded ones are derived from the session flags). */
const RANGE_ENUM: Record<string, string> = { '0': 'A_0', '1-5': 'A_1_5', '6-10': 'A_6_10', '15+': 'A_15_' }
const execucoes = new Map<string, Args>()
const supervisoes = new Map<string, Args[]>()
function sessaoNode(x: (typeof db.sessoesPep)[number]): Record<string, unknown> {
  const pres = db.presencas.filter((p) => p.sessaoId === x.uuid)
  return {
    ...pepBase, ...x, id: x.uuid,
    distrito: locNodeById(x.distritoId), modulo: moduloNode(db.modulosPep.find((m) => m.uuid === x.moduloId)), grupoFamilia: () => grupoNode(db.gruposFamiliares.find((g) => g.uuid === x.grupoId)),
    coordenadorDistrital: userNode('admin'), tecnicoSocial: userNode('operador'), tecnicosFormadores: x.formadores.map(userNode),
    presencas: (args: Args) => connection(pres, args, (p) => ({ ...pepBase, ...p, id: p.uuid, grupoId: x.grupoId, observacoes: null, tipoEncaminhamento: p.estado === 'ENCA' ? { id: 'te-1', nome: 'Saúde' } : null })),
    execucao: execucoes.has(x.uuid) ? (() => { const e = execucoes.get(x.uuid)!; return { ...pepBase, id: `ex-${x.uuid}`, uuid: `ex-${x.uuid}`, dataExecucao: String(e.date), numeroCuidadores: RANGE_ENUM[String(e.numeroCuidadores)] ?? 'A_0', necessitaEncaminhamento: !!e.necessitaEncaminhamento, observacoes: e.observacoes ?? null, praticasPositivas: e.praticasPositivas ?? '[]', desafiosTransmissao: e.desafiosTransmissao ?? '[]', autoAvaliacaoPontosFortes: e.autoAvaliacaoPontosFortes ?? '[]', autoAvaliacaoPontosAtencao: e.autoAvaliacaoPontosAtencao ?? '[]', avaliacaoMetodologia: e.avaliacaoMetodologia ?? '[]', outrasPraticasPositivas: e.outrasPraticasPositivas ?? null, outrosDesafios: e.outrosDesafios ?? null, supervisor: null,  formador: userNode(String(e.formador)), localidade: null } })() : x.status === 'EXEC' ? { ...pepBase, id: `ex-${x.uuid}`, uuid: `ex-${x.uuid}`, dataExecucao: `${x.dataSessao}T${x.horaSessao}`, numeroCuidadores: 'A_1_5', necessitaEncaminhamento: pres.some((p) => p.estado === 'ENCA'), observacoes: 'Sessão decorreu como planeado.', praticasPositivas: '[]', desafiosTransmissao: '[]', autoAvaliacaoPontosFortes: '[]', autoAvaliacaoPontosAtencao: '[]', avaliacaoMetodologia: '[]', outrasPraticasPositivas: null, outrosDesafios: null, supervisor: null,  formador: userNode('admin'), localidade: grupoNode(db.gruposFamiliares.find((g) => g.uuid === x.grupoId))?.localidade } : null,
    supervisoes: (args: Args) => supervisoes.has(x.uuid) ? connection(supervisoes.get(x.uuid)!, args, (v) => ({ ...pepBase, id: String(v.id), uuid: String(v.id), dataSupervisao: v.dataSupervisao, numeroParticipantes: RANGE_ENUM[String(v.numeroParticipantes ?? '0')] ?? 'A_0', necessitaEncaminhamento: !!v.necessitaEncaminhamento, feedbackPontosFortes: v.feedbackPontosFortes, feedbackDesafios: v.feedbackDesafios ?? null, compromissoFormador: v.compromissoFormador ?? null, praticasPositivasEstrategias: v.praticasPositivasEstrategias ?? '[]', desafiosTransmissao: v.desafiosTransmissao ?? '[]', autoAvaliacaoPontosFortes: v.autoAvaliacaoPontosFortes ?? '[]', autoAvaliacaoPontosAtencao: v.autoAvaliacaoPontosAtencao ?? '[]', metodologiaPassos: v.metodologiaPassos ?? '[]', formador: v.formadorId ? userNode('admin') : null, localidade: null, identificadorGrupo: v.identificadorGrupo ?? null, dataModuloAnterior: v.dataModuloAnterior ?? null, observacoes: v.observacoes ?? null, supervisor: userNode(String(v.supervisor)) })) : connection(x.hasSupervisao ? [x] : [], args, () => ({ ...pepBase, id: `sv-${x.uuid}`, uuid: `sv-${x.uuid}`, dataSupervisao: x.dataSessao, numeroParticipantes: 'A_6_10', necessitaEncaminhamento: false, feedbackPontosFortes: 'Boa condução do grupo.', feedbackDesafios: 'Gerir melhor o tempo.', compromissoFormador: 'Preparar materiais com antecedência.', praticasPositivasEstrategias: '[]', desafiosTransmissao: '[]', autoAvaliacaoPontosFortes: '[]', autoAvaliacaoPontosAtencao: '[]', metodologiaPassos: '[]', formador: null, localidade: null, identificadorGrupo: null, dataModuloAnterior: null, observacoes: null, supervisor: userNode('admin') })),
  }
}


// ---------------------------------------------------------------- school (alunos / módulos educacionais)
type Aluno = (typeof db.alunos)[number]
type ModuloEd = (typeof db.modulosEducacionais)[number]
const alunoName = (a: Aluno) => {
  const ind = db.individuals.find((i) => i.uuid === a.individualId)
  return ind ? `${ind.firstName} ${ind.lastName}` : `${a.firstName ?? ''} ${a.lastName ?? ''}`.trim()
}
const disciplinaNode = (d: (typeof db.disciplinas)[number]) => ({ ...pepBase, ativo: true, faixaFaltasAceitaveis: null, ...d, id: d.uuid })
const classeNode = (c: (typeof db.classes)[number]) => ({
  ...pepBase, ativo: true, ...c, id: c.uuid,
  disciplinasAssociadas: (args: Args) => connection(c.disciplinas.flatMap((id) => db.disciplinas.filter((d) => d.uuid === id)), args, (d) => {
    const lim = (c as { limites?: Record<string, number | null> }).limites?.[d.uuid]
    return { id: `${c.uuid}-${d.uuid}`, disciplina: disciplinaNode(d), quantidadeFaltasAceitaveis: lim ?? null, limiteFaltas: lim ?? d.quantidadeFaltasAceitaveis }
  }),
})
const escolaNode = (id: string | null) => { const e = db.escolas.find((x) => x.uuid === id); return e ? { ...pepBase, ativo: true, nivel: null, ...e, id: e.uuid, distrito: locNodeById(e.distritoId), localidade: (e as { localidadeId?: number }).localidadeId ? locNodeById((e as { localidadeId?: number }).localidadeId!) : null } : null }
const classeById = (id: string | null) => { const c = db.classes.find((x) => x.uuid === id); return c ? classeNode(c) : null }
function alunoNode(a: Aluno) {
  const ind = db.individuals.find((i) => i.uuid === a.individualId)
  return {
    ...pepBase, ...a, id: a.uuid, firstName: ind?.firstName ?? a.firstName, lastName: ind?.lastName ?? a.lastName, dob: ind?.dob ?? a.dob,
    individual: ind ? individualNode(ind) : null, distrito: locNodeById(a.distritoId), localidade: a.localidade ? { id: a.localidade, name: a.localidade } : null,
    escola: escolaNode(a.escolaId), classe: classeById(a.classeId), classeQueFrequenta: classeById(a.classeQueFrequentaId),
    escolaridadeActual: a.escolaridadeActual || null,
    nia: alunoNia(a),
  }
}
const alunoNia = (a: Aluno) => { const m = memberships(a.individualId)[0]; const g = m && db.groups.find((x) => x.uuid === m.groupId); return g ? g.code : alunoNiaLegacy(a) }
const alunoNiaLegacy = (a: Aluno) => (parseInt(a.uuid.slice(0, 2), 16) % 5 === 0 ? null : `NIA${parseInt(a.uuid.slice(0, 6), 16).toString().padStart(8, '0').slice(0, 8)}`)
function readFaltas(input: Args) {
  const all = [...((input.disciplinasBasicas as Args[]) ?? []), ...((input.disciplinasAvancadas as Args[]) ?? [])]
  const seen = new Set<string>()
  return all.map((d) => {
    const key = `${String(d.disciplinaId)}-${String(d.trimestre)}`
    if (seen.has(key)) throw new Error('Disciplina repetida no mesmo trimestre.')
    seen.add(key)
    if (![1, 2, 3].includes(Number(d.trimestre)) || Number(d.numeroDeFaltas) < 0) throw new Error('Faltas inválidas.')
    return { disciplinaId: String(d.disciplinaId), trimestre: Number(d.trimestre), numeroDeFaltas: Number(d.numeroDeFaltas) }
  })
}
const faixaFor = (f: { numeroDeFaltas: number }[]) => { const n = f.reduce((a, x) => a + x.numeroDeFaltas, 0); return n <= 5 ? 'LOW' : n <= 15 ? 'MEDIUM' : 'HIGH' }
function moduloEducacionalNode(m: ModuloEd) {
  const escola = escolaNode(m.escolaId)
  const a = db.alunos.find((x) => x.uuid === m.alunoId)
  const classe = db.classes.find((c) => c.nome === m.classe)
  return {
    ...pepBase, ...m, id: m.uuid, aproveitamentoPrimeiroTrimestre: m.aproveitamento, escolaridadeActual: a?.escolaridadeActual || 'EP2', escola, escolaActual: escola,
    classe: classe ? classeNode(classe) : { id: m.classe, nome: m.classe }, classeQueFrequenta: classe ? classeNode(classe) : { id: m.classe, nome: m.classe }, informacoesLocalizacao: '{}',
    idMembroCrianca: a?.idMembroCrianca ?? null, idDaCrianca: a?.idDaCrianca ?? null, dataNascimento: a ? alunoNode(a).dob : null,
    aluno: a ? alunoNode(a) : { id: `al-${m.uuid}`, individual: individualNode(db.individuals.find((i) => i.uuid === m.individualId)!), distrito: locNodeById(m.distritoId) },
    disciplinas: m.faltas.map((f) => { const d = db.disciplinas.find((x) => x.uuid === f.disciplinaId)!; return { id: `${m.uuid}-${f.disciplinaId}-${f.trimestre}`, disciplina: disciplinaNode(d), tipo: d.nivel, trimestre: f.trimestre, numeroDeFaltas: f.numeroDeFaltas } }),
  }
}

// ---------------------------------------------------------------- async mutations
function adminUserNode(u: MockAdminUser) {
  return {
    id: relayId('UserGQLType', u.uuid), username: u.username, validityFrom: '2025-01-15T09:00:00', validityTo: u.isDeleted ? new Date().toISOString() : null,
    iUser: {
      id: btoa(`InteractiveUserGQLType:${u.iUserId}`), uuid: u.uuid, legacyId: u.iUserId, otherNames: u.otherNames, lastName: u.lastName, email: u.email, phone: u.phone, loginName: u.username,
      lastLogin: u.lastLogin, languageId: u.languageId, language: { code: u.languageId, name: u.languageId }, roles: db.roles.filter((r) => u.roleIds.includes(r.legacyId) && !r.isDeleted).map(roleNode),
    },
  }
}

function roleNode(r: MockRole) {
  return {
    id: btoa(`RoleGQLType:${r.legacyId}`), uuid: r.uuid, legacyId: r.legacyId, name: r.name, altLanguage: r.altLanguage, isSystem: r.isSystem, isBlocked: r.isBlocked,
    validityFrom: r.validityFrom, validityTo: null, systemRoleId: r.isSystem || null, auditUserId: 1,
    userRoles: Array.from({ length: r.users }, (_, i) => ({ id: `${r.uuid}-u${i}` })),
    rights: (args: Args) => connection(r.rights, args, (rightId) => ({ id: btoa(`RoleRightGQLType:${r.legacyId}-${rightId}`), rightId, validityFrom: r.validityFrom, validityTo: null, legacyId: null, auditUserId: 1, role: null })),
  }
}

function uploadHistoryNode(u: MockUpload) {
  const date = new Date(u.createdAt).toISOString().slice(0, 19)
  const status = uploadStatus(u)
  const done = status !== 'PENDING' && status !== 'IN_PROGRESS'
  const error = u.fatal ? { error: u.fatal } : done && u.invalid.length ? { invalid_rows: u.invalid.length, errors: u.invalid.slice(0, 20) } : {}
  const plan = u.planId ? db.benefitPlans.find((p) => p.uuid === u.planId) : null
  return {
    id: u.uuid, uuid: u.uuid, workflow: u.workflow, dateCreated: date, isDeleted: false, version: 1,
    jsonExt: JSON.stringify(done ? { rows: u.rows, imported: u.fatal ? 0 : u.rows - u.invalid.length } : {}), userCreated: { username: u.username },
    benefitPlan: plan ? planNode(plan) : null,
    dataUpload: { id: u.uuid, uuid: u.uuid, sourceName: u.sourceName, sourceType: u.sourceType, status, error: JSON.stringify(error), dateCreated: date, dateUpdated: date },
  }
}

/** Like the backend: fieldsColumns is json.loads()-ed, so it must be a JSON string. */
function exportCols(a: Args) { if (a.fieldsColumns != null && typeof a.fieldsColumns !== 'string') throw new Error('the JSON object must be str, bytes or bytearray, not dict'); return a.fieldsColumns ? JSON.parse(String(a.fieldsColumns)) : {} }

function startMutation(input: Args, apply: () => void) {
  const user = requireRight()
  const log: MockMutationLog = {
    id: relayId('MutationLogGQLType', db.logs.length + 1),
    clientMutationId: String(input.clientMutationId ?? crypto.randomUUID()),
    clientMutationLabel: (input.clientMutationLabel as string) ?? null,
    requestDateTime: new Date().toISOString(),
    status: 0,
    error: null,
    username: user.username,
  }
  db.logs.unshift(log)
  setTimeout(() => {
    try {
      apply()
      log.status = 2
    } catch (e) {
      log.status = 1
      log.error = JSON.stringify([{ message: (e as Error).message }])
    }
  }, mockConfig.mutationDelayMs)
  return { clientMutationId: log.clientMutationId, internalId: null }
}

function checkUniqueIdNumber(ext: Record<string, unknown>, exceptUuid?: string) {
  const n = ext.num_doc_id
  if (!n) return
  const clash = db.individuals.find((i) => !i.isDeleted && i.uuid !== exceptUuid && (i.jsonExt as Record<string, unknown>).num_doc_id === n)
  if (clash) throw new Error(`Já existe um indivíduo com o n.º de identidade ${String(n)} (${clash.firstName} ${clash.lastName}).`)
}

function pushHistory(i: MockIndividual) {
  const h = db.history.get(i.uuid) ?? []
  h.push({ snapshot: { ...i, jsonExt: structuredClone(i.jsonExt) }, historyId: crypto.randomUUID(), date: i.dateUpdated, user: i.userUpdated })
  db.history.set(i.uuid, h)
}

// ---------------------------------------------------------------- root value
const TIPOS_ENC: { id: string; uuid: string; codigo: string; nome: string; descricao: string | null; ativo: boolean }[] = ['Saúde', 'Registo civil', 'Apoio psicossocial', 'Educação'].map((nome, i) => ({ id: `te-${i + 1}`, uuid: `te-${i + 1}`, codigo: `TE0${i + 1}`, nome, descricao: null, ativo: true }))
const ATTACHMENT_TYPES = ['Documento de identificação', 'Comprovativo', 'Fotografia', 'Outro'].map((n, i) => ({ id: btoa(`TicketAttachmentTypeGQLType:${i + 1}`), ticketAttachmentType: n, isAutogenerated: false, ticketGeneralType: 'FILE', validityFrom: '2024-01-01T00:00:00' }))
let attTypeSeq = ATTACHMENT_TYPES.length
const ATTACHMENTS: { id: string; ticketId: string; title: string; filename: string; mime: string; date: string; generalType: 'FILE' | 'URL'; url: string | null; type: string; document: string; deleted?: boolean }[] = []
const TICKET_INVOLVED: { uuid: string; codigo: string; nome: string; descricao: string | null; ativo: boolean }[] = [['RECL', 'Reclamante'], ['AGSO', 'Agente social'], ['ESC', 'Escola'], ['BNC', 'Banco']].map(([codigo, nome]) => ({ uuid: crypto.randomUUID(), codigo, nome, descricao: null, ativo: true }))
const TICKET_FLAGS: { uuid: string; codigo: string; nome: string; descricao: string | null; ativo: boolean }[] = [{ uuid: crypto.randomUUID(), codigo: 'URG', nome: 'Urgente', descricao: null, ativo: true }, { uuid: crypto.randomUUID(), codigo: 'VBG', nome: 'Violência baseada no género', descricao: 'Tratamento confidencial', ativo: true }]
type CatRow = { uuid: string; id?: string; codigo: string; nome: string; ativo?: boolean } & Record<string, unknown>
const CAT_FIELDS = ['codigo', 'nome', 'descricao', 'ordem', 'duracaoSemanas', 'ativo']
/** Generic create/update/delete for code+name catalogs (settings screens). */
function catalogCrud(list: () => CatRow[], label: string, right: number) {
  const find = (id: unknown) => list().find((x) => x.uuid === id || x.id === id)
  const dup = (codigo: unknown, self?: CatRow) => list().some((x) => x !== self && x.codigo === codigo)
  const pick = (input: Args) => Object.fromEntries(CAT_FIELDS.filter((k) => k in input && !(k === 'ordem' && input[k] == null)).map((k) => [k, input[k]]))
  return {
    create: ({ input }: { input: Args }) => startMutation(input, () => {
      needRight(right, 'gerir esta lista')
      if (dup(input.codigo)) throw new Error(`Já existe ${label} com o código ${String(input.codigo)}.`)
      const uuid = crypto.randomUUID()
      list().push({ ativo: true, descricao: null, ordem: list().length + 1, ...pick(input), uuid, id: uuid } as unknown as CatRow)
    }),
    update: ({ input }: { input: Args }) => startMutation(input, () => {
      needRight(right, 'gerir esta lista')
      const r = find(input.id)
      if (!r) throw new Error(`${label} não encontrado.`)
      if (input.codigo && dup(input.codigo, r)) throw new Error(`Já existe ${label} com o código ${String(input.codigo)}.`)
      Object.assign(r, pick(input))
    }),
    del: ({ input }: { input: Args }) => startMutation(input, () => {
      needRight(right, 'gerir esta lista')
      const i = list().findIndex((x) => x.uuid === input.id || x.id === input.id)
      if (i < 0) throw new Error(`${label} não encontrado.`)
      list().splice(i, 1)
    }),
  }
}
const activeOnly = <T,>(list: T[], args: Args): T[] => (args.ativo == null ? list : list.filter((x) => ((x as { ativo?: boolean }).ativo ?? true) === args.ativo))
const pepUser = (id: unknown) => (id ? db.adminUsers.find((u) => relayId('UserGQLType', u.uuid) === id || u.uuid === id)?.username : undefined)
const SUP_JSON = ['supervisores', 'avaliacoesTecnicos', 'sessoesPep', 'modulosDificuldade']
const DIST_NUMS = ['numeroLocalidadesAtendidas', 'numeroFamiliasAtendidas', 'numeroTecnicosFormadores', 'numeroSessoesConduzidas', 'numeroSessoesEsperadas', 'numeroFamiliasPresentes', 'numeroFamiliasEsperadas', 'numeroFamiliasMigraram', 'numeroSessoesPerdidas']
const pickNums = (input: Args) => ({ ...Object.fromEntries(DIST_NUMS.filter((k) => input[k] != null).map((k) => [k, Number(input[k])])), ...pickJson(input, ['dadosTecnicos', 'dadosEncaminhamentos']) })
const pickJson = (input: Args, keys: string[]) => Object.fromEntries(keys.filter((k) => input[k] != null).map((k) => { const v = String(input[k]); if (!Array.isArray(JSON.parse(v))) throw new Error(`${k} deve ser uma lista.`); return [k, v] }))
const roteiroFields = (input: Args) => Object.fromEntries(['dataReuniao', 'horario', 'principaisDesafios', 'oportunidadesMelhoria', 'apreciacaoRelatorios', 'planoAcao', 'proximaReuniao', 'dataProximaReuniao'].filter((k) => k in input).map((k) => [k, input[k] ?? null]).concat(Object.entries(pickJson(input, ['participantes', 'participantesManuais', 'resumoDaAgenda']))))

const needRight = (code: number, what: string) => { if (!currentUser()?.rights.includes(code)) throw new Error(`Sem permissão para ${what}.`) }
const classeLinks = (input: Args) => {
  const ds = ((input.disciplinas as Args[] | undefined) ?? (input.disciplinasIds as string[] | undefined)?.map((id): Args => ({ disciplinaId: id })) ?? [])
  return { disciplinas: ds.map((d) => String(d.disciplinaId)), limites: Object.fromEntries(ds.map((d) => [String(d.disciplinaId), (d.quantidadeFaltasAceitaveis as number) ?? null])) }
}
type Coord = { uuid: string; distritoId: number; coordenador: string; tecnicoAdm: string | null; tecnicos: string[]; ativo: boolean; observacoes: string | null }
const COORDS: Coord[] = []
const coordFields = (input: Args) => ({
  ...('coordenadorId' in input && input.coordenadorId ? { coordenador: pepUser(input.coordenadorId) ?? 'admin' } : {}),
  ...('tecnicoAdministrativoId' in input ? { tecnicoAdm: pepUser(input.tecnicoAdministrativoId) ?? null } : {}),
  ...('tecnicosOperacionaisIds' in input ? { tecnicos: ((input.tecnicosOperacionaisIds as string[]) ?? []).map((x) => pepUser(x)).filter((x): x is string => !!x) } : {}),
  ...('observacoes' in input ? { observacoes: (input.observacoes as string) ?? null } : {}),
})
function coordNode(c: Coord) {
  return { ...pepBase, ...c, id: c.uuid, distrito: locNodeById(c.distritoId), coordenador: userNode(c.coordenador), tecnicoAdministrativo: c.tecnicoAdm ? userNode(c.tecnicoAdm) : null,
    tecnicosOperacionais: (c.tecnicos ?? []).map((u) => ({ id: `${c.uuid}-${u}`, tecnico: userNode(u), coordenacao: null })) }
}

const CALC_RULES = [
  { uuid: '32d96b58-898a-460a-b357-5fd4b95cd87c', calculationClassName: 'CalculationRule', description: 'Valor fixo por beneficiário', status: 'active', type: 'account_payable', subType: 'benefit_plan', classParam: '[]', dateValidFrom: '2024-01-01', dateValidTo: null, fromTo: '[]' },
  { uuid: '4e4a6f3b-7c2d-4a1e-9d5b-2b8f6c1e0a11', calculationClassName: 'CalculationRuleHousehold', description: 'Valor por agregado e por membro', status: 'active', type: 'account_payable', subType: 'benefit_plan', classParam: '[]', dateValidFrom: '2024-01-01', dateValidTo: null, fromTo: '[]' },
]
type PayPlan = { id: string; code: string; name: string; calculation: string; benefitPlanId: string; periodicity: number; dateValidFrom: string; dateValidTo: string | null; jsonExt: string; isDeleted: boolean }
type PayPoint = { id: string; name: string; locationId: number | null; ppm: string | null; isDeleted: boolean }
const payStore = { plans: null as PayPlan[] | null, points: null as PayPoint[] | null }
const payPlans = () => (payStore.plans ??= db.benefitPlans.map((p) => ({ id: `pp-${p.uuid}`, code: `PP-${p.code}`, name: `Pagamento ${p.name}`, calculation: CALC_RULES[0].uuid, benefitPlanId: p.uuid, periodicity: 1, dateValidFrom: p.dateValidFrom.slice(0, 10), dateValidTo: p.dateValidTo?.slice(0, 10) ?? null, jsonExt: '{"calculation_rule": {"fixed_batch": 1500}}', isDeleted: false })))
const payPoints = () => (payStore.points ??= ['BISTP', 'Balcão de Água Grande', 'Balcão de Mé-Zóchi'].map((name, i) => ({ id: `pt-${i}`, name, locationId: db.locations.filter((l) => l.type === 'D')[i]?.legacyId ?? null, ppm: 'admin', isDeleted: false })))

type TaskGroup = { id: string; code: string; completionPolicy: string; users: string[]; sources: string[]; isDeleted: boolean }
const tgStore = { list: null as TaskGroup[] | null }
const taskGroups = () => (tgStore.list ??= [{ id: 'tg-1', code: 'Aprovadores', completionPolicy: 'ANY', users: ['admin'], sources: ['payroll', 'BenefitPlanService'], isDeleted: false }])
const tgUsers = (input: Args) => {
  const ids = (input.userIds as string[]) ?? []
  if (!ids.length) throw new Error('O grupo precisa de pelo menos um membro.')
  return ids.map((id) => pepUser(id) ?? (USERS.find((u) => u.id === id)?.username) ?? 'admin')
}

const DASHBOARDS = ['Individuals', 'Households', 'Beneficiaries', 'Payments', 'Grievances'].map((name, i) => ({
  id: `dash-${i + 1}`, name, url: `https://opensearch.kenon.st/app/dashboards#/view/${name.toLowerCase()}`, synchDisabled: i === 4, dateUpdated: '2026-11-20T09:00:00',
}))

const HOLDERS = [{ id: 'ph-1', code: 'PH-BISTP', tradeName: 'Banco Internacional de São Tomé e Príncipe' }, { id: 'ph-2', code: 'PH-CST', tradeName: 'Companhia Santomense de Telecomunicações' }]
type MockContract = { id: string; code: string; holderId: string; state: number; amountDue: number | null; amountNotified: number | null; amendment: number; isDeleted: boolean; dateValidFrom: string; dateValidTo: string | null; datePaymentDue: string | null; paymentReference: string | null }
const contractFields = (input: Args) => ({ dateValidFrom: String(input.dateValidFrom ?? new Date().toISOString().slice(0, 10)), dateValidTo: (input.dateValidTo as string) ?? null, datePaymentDue: (input.datePaymentDue as string) ?? null, paymentReference: (input.paymentReference as string) ?? null })
const CONTRACTS: MockContract[] = [{ id: crypto.randomUUID(), code: 'CT-2026-001', holderId: 'ph-1', state: 5, amountDue: 980000, amountNotified: 980000, amendment: 0, isDeleted: false, dateValidFrom: '2026-01-01', dateValidTo: '2026-12-31', datePaymentDue: '2026-02-15', paymentReference: 'BISTP-2026' }]

const locPop = (input: Args) => Object.fromEntries(['malePopulation', 'femalePopulation', 'otherPopulation', 'families'].filter((k) => k in input).map((k) => [k, input[k] ?? null]))

const escolaFields = (input: Args) => ({ nome: String(input.nome), codigo: (input.codigo as string) ?? '', nivel: (input.nivel as string) ?? null, ativo: input.ativo ?? true,
  distritoId: decodeLocationId(input.distritoId) ?? null, localidadeId: input.localidadeId ? decodeLocationId(input.localidadeId) : null })

export const rootValue = {
  // ----- auth (public)
  tokenAuth: ({ username, password }: Args) => {
    const u = USERS.find((x) => x.username === username && x.password === password)
    if (!u) throw new GraphQLError('Please enter valid credentials')
    db.session = { username: u.username, accessValid: true }
    saveSession()
    return { token: 'mock.jwt.token', payload: { username: u.username }, refreshExpiresIn: Math.floor(Date.now() / 1000) + 7 * 86400 }
  },
  refreshToken: () => {
    if (!db.session) throw new GraphQLError('Refresh token is required')
    db.session.accessValid = true
    saveSession()
    return { token: 'mock.jwt.token', payload: { username: db.session.username }, refreshExpiresIn: Math.floor(Date.now() / 1000) + 7 * 86400 }
  },
  getCsrfToken: () => ({ csrfToken: 'mock-csrf-token' }),
  deleteTokenCookie: () => {
    db.session = null
    saveSession()
    return { deleted: true }
  },
  deleteRefreshTokenCookie: () => ({ deleted: true }),
  resetPassword: () => ({ success: true, error: null, clientMutationId: null }),
  setPassword: ({ input }: { input: Args }) => {
    const expected = db.resetTokens.get(String(input.username))
    if (!expected || expected !== input.token) return { success: false, error: 'Ligação inválida ou expirada.', clientMutationId: null }
    const u = USERS.find((x) => x.username === input.username)
    if (u) u.password = String(input.newPassword)
    db.resetTokens.delete(String(input.username))
    return { success: true, error: null, clientMutationId: null }
  },
  changePassword: ({ input }: { input: Args }) => {
    const u = requireRight()
    if (input.oldPassword !== u.password) throw new GraphQLError('A palavra-passe atual não está correta.')
    u.password = String(input.newPassword)
    return { clientMutationId: input.clientMutationId ?? null }
  },

  // ----- queries
  dashboardSummary: () => {
    requireRight()
    return {
      individualsCount: db.individuals.filter((i) => !i.isDeleted).length,
      householdsCount: db.groups.filter((g) => !g.isDeleted).length,
      openTicketsCount: db.tickets.filter((t) => ['RECEIVED', 'OPEN', 'IN_PROGRESS'].includes(t.status)).length,
      pendingPayrollsCount: db.payrolls.filter((p) => p.status === 'PENDING_APPROVAL').length,
      monthlyPayments: db.months,
    }
  },
  mutationLogs: (args: Args) => {
    const u = requireRight()
    let list = db.logs.filter((l) => l.username === u.username)
    if (args.clientMutationId) list = list.filter((l) => l.clientMutationId === args.clientMutationId)
    list = sortBy(list, args.orderBy ?? ['-requestDateTime'], (l, f) => (l as unknown as Record<string, unknown>)[f])
    return connection(list, args, (l) => ({ ...l, jsonExt: l.jsonExt ?? null, user: userNode(l.username) }))
  },
  locations: (args: Args) => {
    requireRight()
    let list = db.locations
    if (args.type) list = list.filter((l) => l.type === args.type)
    if (args.parent_Uuid) {
      const p = db.locations.find((l) => l.uuid === args.parent_Uuid)
      list = list.filter((l) => l.parentId === p?.legacyId)
    }
    return connection(sortBy(list, args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, locationNode)
  },
  individual: (args: Args) => {
    requireRight(159001)
    return connection(filterIndividuals(args), args, individualNode)
  },
  individualHistory: (args: Args) => {
    requireRight(159001)
    const entries = [...(db.history.get(String(args.id)) ?? [])]
    const ordered = sortBy(entries, args.orderBy, (e, f) => (f === 'version' ? e.snapshot.version : e.date))
    return connection(ordered, args, (e) => ({
      ...individualNode(e.snapshot),
      historyId: e.historyId,
      historyDate: e.date,
      historyType: e.snapshot.version === 1 ? '_' : 'HISTORY_1',
      historyUser: userNode(e.user),
      userUpdated: userNode(e.user),
    }))
  },
  group: (args: Args) => {
    requireRight(180001)
    let list = db.groups.filter((g) => !g.isDeleted)
    if (args.id) list = list.filter((g) => g.uuid === args.id)
    if (args.clientMutationId) list = db.groups.filter((g) => g.clientMutationId === args.clientMutationId)
    if (args.search) {
      const q = norm(String(args.search))
      list = list.filter((g) => {
        const h = headOf(g.uuid)
        const e = (h?.jsonExt ?? {}) as Record<string, unknown>
        return [g.code, h && `${h.firstName} ${h.lastName}`, e.vulgo, e.num_doc_id].some((v) => v && norm(String(v)).includes(q))
      })
    }
    if (args.sex) list = list.filter((g) => (headOf(g.uuid)?.jsonExt as Record<string, unknown> | undefined)?.sexo === args.sex)
    if (args.hasChild) list = list.filter((g) => db.memberships.some((m) => m.groupId === g.uuid && !m.isDeleted && ageOf(db.individuals.find((i) => i.uuid === m.individualId)!.dob) < 18))
    if (args.isIdProblem) list = list.filter((g) => !(headOf(g.uuid)?.jsonExt as Record<string, unknown> | undefined)?.num_doc_id)
    if (args.parentLocation) list = list.filter((g) => matchesLocation(g.locationId, args.parentLocation))
    return connection(sortBy(list, args.orderBy, (g, f) => (g as unknown as Record<string, unknown>)[f]), args, groupNode)
  },
  groupIndividual: (args: Args) => {
    requireRight(180001)
    let list = db.memberships.filter((m) => !m.isDeleted && !db.individuals.find((i) => i.uuid === m.individualId)?.isDeleted)
    if (args.group_Id) list = list.filter((m) => m.groupId === args.group_Id)
    if (args.individual_Id) list = list.filter((m) => m.individualId === args.individual_Id)
    return connection(list, args, membershipNode)
  },
  benefitPlan: (args: Args) => {
    requireRight(160001)
    return connection(sortBy(filterPlans(args), args.orderBy ?? ['code'], (p, f) => (p as unknown as Record<string, unknown>)[f]), args, planNode)
  },
  createBenefitPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(160002)) throw new Error('Sem permissão para criar planos.')
    if (db.benefitPlans.some((p) => p.code === input.code && !p.isDeleted)) throw new Error(`Já existe um plano com o código ${String(input.code)}.`)
    const now = new Date().toISOString().slice(0, 19)
    db.benefitPlans.unshift({
      uuid: crypto.randomUUID(), code: String(input.code), name: String(input.name), type: input.type as 'GROUP' | 'INDIVIDUAL',
      dateValidFrom: `${String(input.dateValidFrom)}T00:00:00`, dateValidTo: input.dateValidTo ? `${String(input.dateValidTo)}T00:00:00` : null,
      maxBeneficiaries: (input.maxBeneficiaries as number) ?? null, ceilingPerBeneficiary: (input.ceilingPerBeneficiary as string) ?? null,
      institution: (input.institution as string) ?? null, description: (input.description as string) ?? null,
      isDeleted: false, version: 1, dateCreated: now, dateUpdated: now, userUpdated: currentUser()!.username, clientMutationId: String(input.clientMutationId),
    })
  }),
  updateBenefitPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(160003)) throw new Error('Sem permissão para editar planos.')
    const p = db.benefitPlans.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!p) throw new Error('Plano não encontrado.')
    if (db.benefitPlans.some((x) => x !== p && x.code === input.code && !x.isDeleted)) throw new Error(`Já existe um plano com o código ${String(input.code)}.`)
    Object.assign(p, {
      code: String(input.code), name: String(input.name), type: input.type as 'GROUP' | 'INDIVIDUAL',
      dateValidFrom: `${String(input.dateValidFrom)}T00:00:00`, dateValidTo: input.dateValidTo ? `${String(input.dateValidTo)}T00:00:00` : null,
      maxBeneficiaries: (input.maxBeneficiaries as number) ?? null, ceilingPerBeneficiary: (input.ceilingPerBeneficiary as string) ?? null,
      institution: (input.institution as string) ?? null, description: (input.description as string) ?? null,
      version: p.version + 1, dateUpdated: new Date().toISOString().slice(0, 19), userUpdated: currentUser()!.username,
    })
  }),
  closeBenefitPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(160005)) throw new Error('Sem permissão para fechar planos.')
    const today = new Date().toISOString().slice(0, 10)
    for (const p of db.benefitPlans.filter((x) => (input.ids as string[]).includes(x.uuid))) Object.assign(p, { dateValidTo: `${today}T00:00:00`, version: p.version + 1 })
  }),
  deleteBenefitPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(160004)) throw new Error('Sem permissão para eliminar planos.')
    for (const p of db.benefitPlans.filter((x) => (input.ids as string[]).includes(x.uuid))) p.isDeleted = true
  }),
  benefitPlanHistory: (args: Args) => {
    requireRight(160001)
    const p = db.benefitPlans.find((x) => x.uuid === args.id)
    const versions = p ? Array.from({ length: p.version }, (_, i) => ({ ...p, version: p.version - i })) : []
    return connection(versions, args, (v) => ({ ...planNode(v), historyId: `${v.uuid}-${v.version}`, historyDate: v.dateUpdated, historyType: v.version === 1 ? 'HISTORY_1' : 'HISTORY_2', historyUser: userNode(v.userUpdated) }))
  },
  groupBeneficiary: (args: Args) => {
    requireRight(160001)
    return connection(filterBeneficiaries(args, 'GROUP'), args, beneficiaryNode)
  },
  beneficiary: (args: Args) => {
    requireRight(160001)
    return connection(filterBeneficiaries(args, 'INDIVIDUAL'), args, beneficiaryNode)
  },
  createBeneficiary: ({ input }: { input: Args }) => startMutation(input, () => addBeneficiary(input, 'INDIVIDUAL', String(input.individualId ?? ''))),
  createGroupBeneficiary: ({ input }: { input: Args }) => startMutation(input, () => addBeneficiary(input, 'GROUP', String(input.groupId ?? ''))),
  updateBeneficiary: ({ input }: { input: Args }) => startMutation(input, () => changeBeneficiary(input)),
  updateGroupBeneficiary: ({ input }: { input: Args }) => startMutation(input, () => changeBeneficiary(input)),
  ticketPriorities: (args: Args) => { requireRight(127000); return connection(sortBy(activeOnly(db.ticketPriorities, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, lookupNode) },
  ticketCategories: (args: Args) => {
    requireRight(127000)
    let list = activeOnly(db.ticketCategories, args)
    if (args.parentId_Isnull === true) list = list.filter((c) => !c.parentId)
    const node = (c: (typeof db.ticketCategories)[number]): Record<string, unknown> => ({
      ...lookupNode(c),
      parent: c.parentId ? lookupNode(db.ticketCategories.find((p) => p.uuid === c.parentId)) : null,
      subcategories: (a: Args) => connection(db.ticketCategories.filter((s) => s.parentId === c.uuid), a, node),
    })
    return connection(sortBy(list, args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, node)
  },
  ticketChannels: (args: Args) => { requireRight(127000); return connection(sortBy(activeOnly(db.ticketChannels, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, lookupNode) },
  tickets: (args: Args) => {
    requireRight(127000)
    let list = db.tickets.filter((t) => !t.isDeleted)
    if (args.id) list = list.filter((t) => t.uuid === args.id)
    if (args.clientMutationId) list = db.tickets.filter((t) => t.clientMutationId === args.clientMutationId)
    if (Array.isArray(args.status_In)) list = list.filter((t) => (args.status_In as string[]).includes(t.status))
    if (args.priorityId) list = list.filter((t) => t.priorityId === args.priorityId)
    if (args.categoryId) list = list.filter((t) => t.categoryId === args.categoryId)
    if (args.channelId) list = list.filter((t) => t.channelId === args.channelId)
    if (args.flagsId) list = list.filter((t) => t.flagsId === args.flagsId)
    if (args.involvesChildren != null) list = list.filter((t) => t.involvesChildren === args.involvesChildren)
    if (args.isAnonymous != null) list = list.filter((t) => t.isAnonymous === args.isAnonymous)
    if (args.functionalAreaId) list = list.filter((t) => t.functionalAreaId === args.functionalAreaId)
    if (args.reporterDistrictId) list = list.filter((t) => t.reporterDistrictId === args.reporterDistrictId)
    if (args.attendingStaff_Id) { const u = db.adminUsers.find((x) => x.uuid === args.attendingStaff_Id); list = list.filter((t) => !!u && t.attendingStaff === u.username) }
    if (args.myQueue) {
      // Like the backend: 127007 sees RECEIVED ones; everybody sees pending ones of their own roles (admin sees all pending).
      const u = currentUser()!
      const myRoles = db.roles.filter((r) => u.username === 'admin' || (u.roles ?? []).includes(r.name)).map((r) => btoa(`RoleGQLType:${r.legacyId}`))
      list = list.filter((t) => (t.status === 'RECEIVED' && u.rights.includes(127007)) || (['OPEN', 'IN_PROGRESS'].includes(t.status) && (u.username === 'admin' || myRoles.includes(t.functionalAreaId ?? ''))))
    }
    if (args.reporterId) list = list.filter((t) => t.reporterId === args.reporterId)
    if (args.search) { const q = norm(String(args.search)); list = list.filter((t) => [t.code, t.title, t.reporterName].some((v) => v && norm(v).includes(q))) }
    const prio = (t: Ticket) => findLookup(db.ticketPriorities, t.priorityId)?.ordem ?? 9
    return connection(sortBy(list, args.orderBy ?? ['-dateCreated'], (t, f) => (f === 'priorityOrdem' || f === 'priority__ordem' ? prio(t) : (t as unknown as Record<string, unknown>)[f])), args, ticketNode)
  },
  ticketAttachmentType: (args: Args) => connection(ATTACHMENT_TYPES.filter((x) => !args.ticketGeneralType || x.ticketGeneralType === args.ticketGeneralType), args, (x) => x),
  createTicketAttachmentType: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127002)
    if (!String(input.ticketAttachmentType ?? '').trim()) throw new Error('O nome é obrigatório.')
    ATTACHMENT_TYPES.push({ id: btoa(`TicketAttachmentTypeGQLType:${++attTypeSeq}`), ticketAttachmentType: String(input.ticketAttachmentType), isAutogenerated: !!input.isAutogenerated, ticketGeneralType: String(input.ticketGeneralType ?? 'FILE'), validityFrom: new Date().toISOString() })
  }),
  updateTicketAttachmentType: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127002)
    const r = ATTACHMENT_TYPES.find((x) => x.id === input.id)
    if (!r) throw new Error('Tipo de anexo não encontrado.')
    Object.assign(r, { ticketAttachmentType: String(input.ticketAttachmentType), ticketGeneralType: String(input.ticketGeneralType ?? r.ticketGeneralType) })
  }),
  deleteTicketAttachmentType: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127003)
    const i = ATTACHMENT_TYPES.findIndex((x) => x.id === input.id)
    if (i < 0) throw new Error('Tipo de anexo não encontrado.')
    ATTACHMENT_TYPES.splice(i, 1)
  }),
  ticketAttachments: (args: Args) => {
    requireRight(127000)
    let list = ATTACHMENTS.filter((a) => !a.deleted)
    if (args.ticket_Id) list = list.filter((a) => a.ticketId === relayUuid(String(args.ticket_Id)))
    if (args.id) list = list.filter((a) => a.id === relayUuid(String(args.id)))
    return connection(list, args, (a) => ({ ...a, predefinedType: { id: '1', ticketAttachmentType: a.type }, validityFrom: a.date }))
  },
  comments: (args: Args) => {
    requireRight(127004)
    requireRight(127000)
    let list = db.comments
    if (args.ticket_Id) list = list.filter((c) => c.ticketId === args.ticket_Id)
    return connection(sortBy(list, args.orderBy, (c, f) => (c as unknown as Record<string, unknown>)[f]), args, (c) => {
      const u = USERS.find((x) => x.username === c.user)
      return { ...c, id: c.uuid, commenterFirstName: u?.otherNames ?? null, commenterLastName: u?.lastName ?? null, userCreated: userNode(c.user), ticket: () => ticketNode(db.tickets.find((t) => t.uuid === c.ticketId)!) }
    })
  },
  createTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    const user = currentUser()!
    if (!input.title) throw new Error('O título é obrigatório.')
    const now = new Date().toISOString()
    db.tickets.unshift({
      uuid: crypto.randomUUID(), code: `GRS${String(41 + db.tickets.length).padStart(8, '0')}`, title: '', description: '', status: 'RECEIVED', resolution: null, resolutionAgreements: null,
      priorityId: null, categoryId: null, channelId: null, reporterId: null, reporterName: null, reporterPhone: null, isAnonymous: false, involvesChildren: false,
      dateOfIncident: null, dueDate: null, attendingStaff: null, dateCreated: now, dateUpdated: now, userCreated: user.username, isDeleted: false, version: 1,
      ...ticketInput(input), clientMutationId: String(input.clientMutationId),
    } as Ticket)
  }),
  updateTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    const t = db.tickets.find((x) => x.uuid === input.id)
    if (!t) throw new Error('Reclamação não encontrada.')
    Object.assign(t, ticketInput(input), { dateUpdated: new Date().toISOString(), version: t.version + 1 })
  }),
  admitTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127007)
    const t = db.tickets.find((x) => x.uuid === input.id)
    if (!t) throw new Error('Reclamação não encontrada.')
    if (t.status !== 'RECEIVED') throw new Error('Só é possível admitir reclamações recebidas.')
    if (!input.priorityId || !input.functionalAreaId) throw new Error('Prioridade e área funcional são obrigatórias.')
    const children = input.involvesChildren != null ? !!input.involvesChildren : t.involvesChildren
    if (children && db.ticketPriorities.find((p) => p.uuid === relayUuid(String(input.priorityId)))?.codigo !== 'ALTA') throw new Error('Reclamações que envolvem crianças têm de ter prioridade Alta.')
    Object.assign(t, { involvesChildren: children, functionalAreaId: String(input.functionalAreaId), admittedBy: currentUser()!.username, admissionDate: new Date().toISOString().slice(0, 10), status: 'OPEN', priorityId: relayUuid(String(input.priorityId)), version: t.version + 1 })
  }),
  resolveTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127006)
    const t = db.tickets.find((x) => x.uuid === input.id)
    if (!t) throw new Error('Reclamação não encontrada.')
    if (t.status !== 'OPEN' && t.status !== 'IN_PROGRESS') throw new Error('Só é possível resolver reclamações abertas ou em curso.')
    if (!String(input.agreements ?? '').trim() || !(input.involvedPartyIds as unknown[])?.length) throw new Error('Acordos e partes envolvidas são obrigatórios.')
    Object.assign(t, { resolutionDate: String(input.resolutionDate ?? new Date().toISOString().slice(0, 10)), resolvedBy: currentUser()!.username, involvedPartyIds: (input.involvedPartyIds as string[]).map((x) => relayUuid(String(x))), status: 'RESOLVED', resolutionAgreements: String(input.agreements), version: t.version + 1 })
  }),
  rejectTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127007)
    const t = db.tickets.find((x) => x.uuid === input.id)
    if (!t) throw new Error('Reclamação não encontrada.')
    if (t.status !== 'RECEIVED') throw new Error('Só é possível rejeitar reclamações recebidas.')
    if (!String(input.rejectionReason ?? '').trim()) throw new Error('O motivo da rejeição é obrigatório.')
    Object.assign(t, { rejectionReason: String(input.rejectionReason), status: 'REJECTED', version: t.version + 1 })
    db.comments.push({ uuid: crypto.randomUUID(), ticketId: t.uuid, comment: String(input.rejectionReason), isResolution: false, dateCreated: new Date().toISOString(), user: currentUser()!.username })
  }),
  reopenTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127002)
    const t = db.tickets.find((x) => x.uuid === input.id)
    if (!t) throw new Error('Reclamação não encontrada.')
    Object.assign(t, { status: 'OPEN', version: t.version + 1 })
  }),
  createTicketAttachment: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127001); requireRight(127002)
    if (!db.tickets.some((t) => t.uuid === input.ticketUuid)) throw new Error('Reclamação não encontrada.')
    if (!ATTACHMENT_TYPES.some((x) => x.ticketAttachmentType === String(input.predefinedType))) throw new Error('TicketAttachmentType matching query does not exist.')
    ATTACHMENTS.push({ id: crypto.randomUUID(), ticketId: String(input.ticketUuid), title: String(input.title ?? ''), filename: String(input.filename ?? ''), mime: String(input.mime ?? ''), date: String(input.date ?? new Date().toISOString().slice(0, 10)), generalType: 'FILE', url: null, type: String(input.predefinedType), document: String(input.document ?? '') })
  }),
  deleteTicketAttachment: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127002)
    const a = ATTACHMENTS.find((x) => x.id === input.id && !x.deleted)
    if (!a) throw new Error('unauthorized')
    a.deleted = true
  }),
  deleteTicket: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127003)
    for (const id of (input.ids as string[]) ?? []) { const t = db.tickets.find((x) => x.uuid === id); if (t) t.isDeleted = true }
  }),
  createComment: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(127005)
    if (!String(input.comment ?? '').trim()) throw new Error('O comentário está vazio.')
    db.comments.push({ uuid: crypto.randomUUID(), ticketId: String(input.ticketId), comment: String(input.comment), isResolution: false, dateCreated: new Date().toISOString(), user: currentUser()!.username })
  }),
  paymentCycle: (args: Args) => {
    requireRight(200001)
    let list = [...db.paymentCycles]
    if (args.id) list = list.filter((c) => c.uuid === args.id)
    if (args.status) list = list.filter((c) => c.status === args.status)
    if (args.code_Icontains) list = list.filter((c) => c.code.includes(String(args.code_Icontains)))
    return connection(sortBy(list, args.orderBy, (c, f) => (c as unknown as Record<string, unknown>)[f]), args, cycleNode)
  },
  createPaymentCycle: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(200002)) throw new Error('Sem permissão para criar ciclos.')
    if (db.paymentCycles.some((c) => c.code === input.code)) throw new Error(`Já existe um ciclo com o código ${String(input.code)}.`)
    db.paymentCycles.unshift({ ...db.paymentCycles[0], uuid: crypto.randomUUID(), code: String(input.code), startDate: String(input.startDate), endDate: String(input.endDate), status: input.status as never, dateCreated: new Date().toISOString().slice(0, 19) })
  }),
  updatePaymentCycle: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(200003)) throw new Error('Sem permissão para editar ciclos.')
    const c = db.paymentCycles.find((x) => x.uuid === input.id)
    if (!c) throw new Error('Ciclo não encontrado.')
    Object.assign(c, { code: String(input.code), startDate: String(input.startDate), endDate: String(input.endDate), status: input.status })
  }),
  payroll: (args: Args) => {
    requireRight(202001)
    let list = db.payrolls.filter((p) => !p.isDeleted)
    if (args.id) list = list.filter((p) => p.uuid === args.id)
    if (Array.isArray(args.status_In)) list = list.filter((p) => (args.status_In as string[]).includes(p.status))
    if (args.name_Icontains) { const q = norm(String(args.name_Icontains)); list = list.filter((p) => norm(p.name).includes(q)) }
    if (args.paymentCycle_Id) list = list.filter((p) => p.cycleId === args.paymentCycle_Id)
    if (args.paymentMethod) list = list.filter((p) => p.paymentMethod === args.paymentMethod)
    return connection(sortBy(list, args.orderBy ?? ['-dateCreated'], (p, f) => (p as unknown as Record<string, unknown>)[f]), args, payrollNode)
  },
  benefitsSummary: ({ payrollId }: Args) => {
    requireRight(202001)
    const list = db.benefits.filter((b) => b.payrollId === payrollId && b.status !== 'REJECTED' && b.status !== 'DUPLICATE')
    const due = list.reduce((s, b) => s + Number(b.amount), 0)
    const received = list.filter((b) => b.status === 'RECONCILED').reduce((s, b) => s + Number(b.amount), 0)
    return { totalAmountDue: due.toFixed(2), totalAmountReceived: received.toFixed(2) }
  },
  beneficiaryExport: (a: Args) => { requireRight(170001); exportCols(a); return 'mock-export-beneficiaries' },
  groupBeneficiaryExport: (a: Args) => { requireRight(170001); exportCols(a); return 'mock-export-groups' },
  benefitConsumptionByPayroll: (args: Args) => {
    requireRight(202001)
    let list = db.benefits.filter((b) => b.payrollId === args.payrollUuid)
    if (Array.isArray(args.status_In)) list = list.filter((b) => (args.status_In as string[]).includes(b.status))
    if (args.individual_LastName_Icontains) { const q = norm(String(args.individual_LastName_Icontains)); list = list.filter((b) => norm(db.individuals.find((i) => i.uuid === b.individualId)?.lastName ?? '').includes(q)) }
    const ST = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'SUSPENDED', 'GRADUATED', 'POTENTIAL', null]
    return connection(list, args, (b) => { const n = parseInt(String(b.individualId).replace(/\D/g, '').slice(0, 6) || '0', 10); return { ...benefitNode(b), nia: n % 9 === 0 ? null : `NIA${String(n).padStart(8, '0').slice(0, 8)}`, beneficiaryStatus: ST[n % ST.length] } })
  },
  task: (args: Args) => {
    requireRight(190001)
    let list = [...db.tasks]
    if (args.id) list = list.filter((t) => t.uuid === relayUuid(String(args.id)))
    if (args.status) list = list.filter((t) => t.status === args.status)
    if (args.source) list = list.filter((t) => t.source === args.source)
    if (Array.isArray(args.entityIds)) list = list.filter((t) => (args.entityIds as string[]).includes(t.entityId))
    if (args.entityString_Icontains) { const q = norm(String(args.entityString_Icontains)); list = list.filter((t) => norm(t.entityString).includes(q)) }
    return connection(sortBy(list, args.orderBy ?? ['-dateCreated'], (t, f) => (t as unknown as Record<string, unknown>)[f]), args, taskNode)
  },
  resolveTask: ({ input }: { input: Args }) => startMutation(input, () => {
    const tk = db.tasks.find((t) => t.uuid === input.id)
    if (!tk) throw new Error('Tarefa não encontrada.')
    if (tk.status === 'COMPLETED' || tk.status === 'FAILED') throw new Error('Esta tarefa já foi resolvida.')
    const decision = JSON.parse(String(input.businessStatus)) as Record<string, string>
    const value = Object.values(decision)[0]
    if (value !== 'APPROVED' && value !== 'FAILED') throw new Error('businessStatus inválido.')
    tk.businessStatus = { ...tk.businessStatus, ...decision }
    tk.status = value === 'APPROVED' ? 'COMPLETED' : 'FAILED'
    if (tk.source === 'payroll') setPayrollStatus([tk.entityId], ['PENDING_APPROVAL'], value === 'APPROVED' ? 'APPROVE_FOR_PAYMENT' : 'REJECTED')
  }),
  calculationRules: () => ({ calculationRules: CALC_RULES }),
  createLocation: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(121902, 'criar localizações')
    const type = String(input.type) as MockLocation['type']
    if (db.locations.some((l) => l.code === input.code)) throw new Error(`Já existe uma localização com o código ${String(input.code)}.`)
    const parent = input.parentUuid ? db.locations.find((l) => l.uuid === input.parentUuid) : null
    const order = ['R', 'D', 'W', 'V']
    if (type !== 'R' && (!parent || order.indexOf(parent.type) !== order.indexOf(type) - 1)) throw new Error('Escolha uma localização mãe do nível acima.')
    db.locations.push({ legacyId: Math.max(...db.locations.map((l) => l.legacyId)) + 1, uuid: crypto.randomUUID(), code: String(input.code), name: String(input.name), type, parentId: parent?.legacyId ?? null, ...locPop(input) } as MockLocation)
  }),
  updateLocation: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(121903, 'editar localizações')
    const l = db.locations.find((x) => x.uuid === input.uuid)
    if (!l) throw new Error('Localização não encontrada.')
    if (db.locations.some((x) => x !== l && x.code === input.code)) throw new Error(`Já existe uma localização com o código ${String(input.code)}.`)
    const parent = input.parentUuid ? db.locations.find((x) => x.uuid === input.parentUuid) : null
    Object.assign(l, { code: String(input.code), name: String(input.name), ...(parent ? { parentId: parent.legacyId } : {}), ...locPop(input) })
  }),
  deleteLocation: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(121904, 'eliminar localizações')
    const l = db.locations.find((x) => x.uuid === input.uuid)
    if (!l) throw new Error('Localização não encontrada.')
    if (db.locations.some((x) => x.parentId === l.legacyId)) throw new Error(`${l.name} tem localizações dentro: elimine-as ou mova-as primeiro.`)
    if (db.individuals.some((i) => !i.isDeleted && i.locationId === l.legacyId) || db.groups.some((g) => !g.isDeleted && g.locationId === l.legacyId)) throw new Error(`${l.name} está em uso por indivíduos ou agregados.`)
    db.locations.splice(db.locations.indexOf(l), 1)
  }),
  etlServicesByServiceName: (args: Args) => { requireRight(953001); return { etlServices: ['individuals_etl', 'beneficiaries_etl'].filter((n) => !args.nameOfService || n === args.nameOfService).map((nameOfService) => ({ nameOfService })) } },
  etlServiceMutation: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(953002, 'executar importações por API')
    if (!['individuals_etl', 'beneficiaries_etl'].includes(String(input.nameOfService))) throw new Error(`Serviço ${String(input.nameOfService)} desconhecido.`)
  }),
  policyHolder: (args: Args) => { requireRight(152101); return connection(HOLDERS, args, (h) => ({ ...h, isDeleted: false, version: 1 })) },
  contract: (args: Args) => {
    requireRight(152101)
    return connection(CONTRACTS.filter((c) => !c.isDeleted), args, (c) => ({ ...c, isDeleted: false, version: 1, dateValidFrom: `${c.dateValidFrom}T00:00:00`, dateValidTo: c.dateValidTo ? `${c.dateValidTo}T00:00:00` : null, policyHolder: HOLDERS.find((h) => h.id === c.holderId) ?? null }))
  },
  createContract: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(152102, 'criar contratos')
    if (CONTRACTS.some((c) => !c.isDeleted && c.code === input.code)) throw new Error(`Já existe o contrato ${String(input.code)}.`)
    if (!HOLDERS.some((h) => h.id === input.policyHolderId)) throw new Error('Entidade contratante não encontrada.')
    CONTRACTS.unshift({ id: crypto.randomUUID(), code: String(input.code), holderId: String(input.policyHolderId), state: 2, amountDue: null, amountNotified: null, amendment: 0, isDeleted: false, ...contractFields(input) })
  }),
  updateContract: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(152103, 'editar contratos')
    const c = CONTRACTS.find((x) => x.id === input.id)
    if (!c) throw new Error('Contrato não encontrado.')
    if (![1, 2, 6].includes(c.state)) throw new Error('Só contratos em rascunho podem ser editados.')
    Object.assign(c, contractFields(input), input.code ? { code: String(input.code) } : {}, input.policyHolderId ? { holderId: String(input.policyHolderId) } : {})
  }),
  deleteContract: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(152104, 'eliminar contratos')
    for (const id of (input.uuids as string[]) ?? []) {
      const c = CONTRACTS.find((x) => x.id === id)
      if (!c) throw new Error('Contrato não encontrado.')
      if (![1, 2, 6].includes(c.state)) throw new Error('Só contratos em rascunho podem ser eliminados.')
      c.isDeleted = true
    }
  }),
  submitContract: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(152107, 'submeter contratos')
    const c = CONTRACTS.find((x) => x.id === input.id)
    if (!c || ![1, 2, 6].includes(c.state)) throw new Error('O contrato não está em rascunho.')
    c.state = 4; c.amountNotified = c.amountDue = 125000
  }),
  approveContract: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(152108, 'aprovar contratos')
    const c = CONTRACTS.find((x) => x.id === input.id)
    if (!c || c.state !== 4) throw new Error('O contrato não está submetido.')
    c.state = 5
  }),
  counterContract: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(152108, 'contestar contratos')
    const c = CONTRACTS.find((x) => x.id === input.id)
    if (!c || c.state !== 4) throw new Error('O contrato não está submetido.')
    c.state = 11
  }),
  opensearchDashboard: (args: Args) => { requireRight(199001); return connection(DASHBOARDS, args, (d) => ({ ...d, uuid: d.id, isDeleted: false, version: 1 })) },
  updateDashboard: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(199003, 'editar painéis')
    const d = DASHBOARDS.find((x) => x.id === input.id)
    if (!d) throw new Error('Painel não encontrado.')
    Object.assign(d, { name: String(input.name), url: String(input.url), synchDisabled: !!input.synchDisabled, dateUpdated: new Date().toISOString().slice(0, 19) })
  }),
  taskGroup: (args: Args) => {
    requireRight(190001)
    return connection(sortBy(taskGroups().filter((g) => !g.isDeleted && (!args.id || g.id === relayUuid(String(args.id)))), args.orderBy, (g, f) => (g as unknown as Record<string, unknown>)[f]), args, (g) => ({
      ...g, uuid: g.id, isDeleted: false, version: 1, jsonExt: JSON.stringify({ task_sources: g.sources }), user: g.users.map(userNode),
      taskexecutorSet: (a: Args) => connection(g.users, a, (u) => ({ id: `${g.id}-${u}`, user: userNode(u), isDeleted: false })),
    }))
  },
  createTaskGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(190002, 'criar grupos de tarefas')
    if (taskGroups().some((g) => !g.isDeleted && g.code === input.code)) throw new Error(`Já existe o grupo ${String(input.code)}.`)
    taskGroups().push({ id: crypto.randomUUID(), code: String(input.code), completionPolicy: String(input.completionPolicy), users: tgUsers(input), sources: (input.taskSources as string[]) ?? [], isDeleted: false })
  }),
  updateTaskGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(190003, 'editar grupos de tarefas')
    const g = taskGroups().find((x) => x.id === input.id)
    if (!g) throw new Error('Grupo de tarefas não encontrado.')
    if (taskGroups().some((x) => x !== g && !x.isDeleted && x.code === input.code)) throw new Error(`Já existe o grupo ${String(input.code)}.`)
    const same = g.code === input.code && g.completionPolicy === input.completionPolicy && JSON.stringify([...g.sources].sort()) === JSON.stringify([...((input.taskSources as string[]) ?? g.sources)].sort())
    g.users = tgUsers(input) // TaskExecutor rows are written before TaskGroup.save()
    if (same) throw new Error('Record has not be updated - there are no changes in fields')
    Object.assign(g, { code: String(input.code), completionPolicy: String(input.completionPolicy), sources: (input.taskSources as string[]) ?? g.sources })
  }),
  deleteTaskGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(190004, 'eliminar grupos de tarefas')
    for (const id of (input.ids as string[]) ?? []) {
      const g = taskGroups().find((x) => x.id === id)
      if (!g) throw new Error('Grupo de tarefas não encontrado.')
      g.isDeleted = true
    }
  }),
  paymentPlan: (args: Args) => {
    requireRight(202001)
    const list = payPlans().filter((p) => !p.isDeleted && (!args.benefitPlanId || p.benefitPlanId === args.benefitPlanId))
    return connection(sortBy(list, args.orderBy, (p, f) => (p as unknown as Record<string, unknown>)[f]), args, (p) => ({ ...p, benefitPlanTypeName: 'benefit plan', version: 1, dateValidFrom: `${p.dateValidFrom}T00:00:00`, dateValidTo: p.dateValidTo ? `${p.dateValidTo}T00:00:00` : null }))
  },
  paymentPoint: (args: Args) => {
    requireRight(202001)
    return connection(sortBy(payPoints().filter((x) => !x.isDeleted), args.orderBy, (p, f) => (p as unknown as Record<string, unknown>)[f]), args, (x) => ({ ...x, uuid: x.id, location: locationNode(locById(x.locationId)), ppm: x.ppm ? userNode(x.ppm) : null, version: 1 }))
  },
  createPaymentPoint: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(201002, 'criar pontos de pagamento')
    if (payPoints().some((x) => !x.isDeleted && x.name === input.name)) throw new Error(`Já existe o ponto de pagamento ${String(input.name)}.`)
    payPoints().push({ id: `pt-${crypto.randomUUID()}`, name: String(input.name), locationId: Number(input.locationId), ppm: pepUser(input.ppmId) ?? null, isDeleted: false })
  }),
  updatePaymentPoint: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(201003, 'editar pontos de pagamento')
    const x = payPoints().find((p) => p.id === input.id || p.id === `pt-${String(input.id)}`)
    if (!x) throw new Error('Ponto de pagamento não encontrado.')
    Object.assign(x, { name: String(input.name), locationId: Number(input.locationId), ppm: pepUser(input.ppmId) ?? x.ppm })
  }),
  deletePaymentPoint: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(201004, 'eliminar pontos de pagamento')
    for (const id of (input.ids as string[]) ?? []) {
      const x = payPoints().find((p) => p.id === id || p.id === `pt-${id}`)
      if (!x) throw new Error('Ponto de pagamento não encontrado.')
      if (db.payrolls.some((pr) => !pr.isDeleted && pr.paymentPoint === x.name && pr.status !== 'RECONCILED')) throw new Error(`O ponto ${x.name} é usado em folhas em curso.`)
      x.isDeleted = true
    }
  }),
  createPaymentPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(157102, 'criar planos de pagamento')
    if (payPlans().some((p) => !p.isDeleted && p.code === input.code)) throw new Error(`Já existe um plano de pagamento com o código ${String(input.code)}.`)
    if (!db.benefitPlans.some((b) => b.uuid === input.benefitPlanId)) throw new Error('Programa não encontrado.')
    if (!CALC_RULES.some((r) => r.uuid === input.calculation)) throw new Error('Regra de cálculo desconhecida.')
    payPlans().push({ id: `pp-${crypto.randomUUID()}`, code: String(input.code), name: String(input.name), calculation: String(input.calculation), benefitPlanId: String(input.benefitPlanId), periodicity: Number(input.periodicity),
      dateValidFrom: String(input.dateValidFrom), dateValidTo: (input.dateValidTo as string) ?? null, jsonExt: (input.jsonExt as string) ?? '{}', isDeleted: false })
  }),
  updatePaymentPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(157103, 'editar planos de pagamento')
    const p = payPlans().find((x) => x.id === input.id || x.id === `pp-${String(input.id)}`)
    if (!p) throw new Error('Plano de pagamento não encontrado.')
    if (input.code && payPlans().some((x) => x !== p && !x.isDeleted && x.code === input.code)) throw new Error(`Já existe um plano de pagamento com o código ${String(input.code)}.`)
    Object.assign(p, Object.fromEntries(['code', 'name', 'calculation', 'benefitPlanId', 'periodicity', 'dateValidFrom', 'dateValidTo', 'jsonExt'].filter((k) => k in input).map((k) => [k, input[k] ?? (k === 'jsonExt' ? '{}' : null)])))
  }),
  deletePaymentPlan: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(157104, 'eliminar planos de pagamento')
    for (const id of (input.uuids as string[]) ?? []) {
      const p = payPlans().find((x) => x.id === id || x.id === `pp-${id}`)
      if (!p) throw new Error('Plano de pagamento não encontrado.')
      p.isDeleted = true
    }
  }),
  createPayroll: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(202002)) throw new Error('Sem permissão para criar folhas.')
    const pplan = payPlans().find((x) => x.id === input.paymentPlanId || x.id === `pp-${String(input.paymentPlanId)}`)
    const planUuid = pplan?.benefitPlanId ?? String(input.paymentPlanId).replace(/^pp-/, '')
    const plan = db.benefitPlans.find((p) => p.uuid === planUuid)
    if (!plan) throw new Error('Plano de pagamento não encontrado.')
    const cycle = db.paymentCycles.find((c) => c.uuid === input.paymentCycleId)
    if (!cycle) throw new Error('Ciclo de pagamento não encontrado.')
    if (db.payrolls.some((p) => p.name === input.name && !p.isDeleted)) throw new Error('Já existe uma folha com este nome.')
    const pr = {
      uuid: crypto.randomUUID(), name: String(input.name), planId: plan.uuid, cycleId: cycle.uuid, status: 'PENDING_APPROVAL' as const, paymentMethod: String(input.paymentMethod),
      paymentPoint: input.paymentPointId ? payPoints().find((x) => x.id === input.paymentPointId || x.id === `pt-${String(input.paymentPointId)}`)?.name ?? null : null, paymentDate: (input.paymentDate as string) ?? null,
      dateCreated: new Date().toISOString().slice(0, 19), userCreated: currentUser()!.username, isDeleted: false,
    }
    db.payrolls.unshift(pr)
    const subjects = db.beneficiaries.filter((b) => b.planId === plan.uuid && b.status === 'ACTIVE')
    subjects.forEach((b, k) => {
      const individualId = plan.type === 'GROUP' ? db.memberships.find((m) => m.groupId === b.subjectId && m.role === 'HEAD')?.individualId : b.subjectId
      if (!individualId) return
      db.benefits.push({ uuid: crypto.randomUUID(), payrollId: pr.uuid, individualId, code: `BC-N${String(k + 1).padStart(4, '0')}`, amount: plan.type === 'GROUP' ? '1500.00' : '800.00', status: 'ACCEPTED', receipt: null, paymentDate: null })
    })
    db.tasks.unshift({ uuid: crypto.randomUUID(), source: 'payroll', entityId: pr.uuid, entityString: pr.name, status: 'RECEIVED', businessEvent: 'payroll_approval', businessStatus: {}, businessData: { name: pr.name }, dateCreated: pr.dateCreated, userCreated: pr.userCreated })
  }),
  rejectPayroll: ({ input }: { input: Args }) => startMutation(input, () => setPayrollStatus(input.ids, ['APPROVE_FOR_PAYMENT'], 'REJECTED')),
  updatePayrollPaymentDate: ({ input }: { input: Args }) => startMutation(input, () => {
    const pr = db.payrolls.find((p) => p.uuid === input.id)
    if (!pr) throw new Error('Folha não encontrada.')
    if (!['PENDING_APPROVAL', 'APPROVE_FOR_PAYMENT'].includes(pr.status) || db.benefits.some((b) => b.payrollId === pr.uuid && b.paymentDate)) throw new Error('payroll.validation.payroll.payment_date_locked')
    if (String(input.paymentDate) < new Date().toISOString().slice(0, 10)) throw new Error('payroll.validation.payroll.payment_date_in_past')
    pr.paymentDate = String(input.paymentDate)
  }),
  makePaymentForPayroll: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(202002)) throw new Error('Sem permissão para enviar pagamentos.')
    for (const id of (input.ids as string[]) ?? []) {
      const pr = db.payrolls.find((p) => p.uuid === id)
      if (!pr) throw new Error('Folha não encontrada.')
      if (pr.status !== 'APPROVE_FOR_PAYMENT') throw new Error(`A folha “${pr.name}” tem de estar aprovada para pagamento.`)
      if (pr.paymentMethod !== 'StrategyBistpPayment') { pr.paymentDate = new Date().toISOString().slice(0, 10); continue }
      // Like StrategyBistpPayment: ACCEPTED benefits with NIB go to the bank (APPROVE_FOR_PAYMENT), the rest stay ACCEPTED with a reason.
      for (const b of db.benefits.filter((x) => x.payrollId === pr.uuid && x.status === 'ACCEPTED')) {
        const ind = db.individuals.find((i) => i.uuid === b.individualId)
        if (!ind?.nib) { b.jsonExt = { ...b.jsonExt, bistp_skip_reason: 'nib_ausente' }; continue }
        if (Number(ind.nib.slice(-1)) === 7) { b.status = 'REJECTED'; b.jsonExt = { ...b.jsonExt, bistp_rejection_reason: 'Conta bloqueada' }; continue }
        b.status = 'APPROVE_FOR_PAYMENT'; b.paymentDate = pr.paymentDate ?? new Date().toISOString().slice(0, 10)
        delete b.jsonExt?.bistp_skip_reason
      }
    }
  }),
  csvReconciliationUpload: (args: Args) => {
    requireRight(202001)
    return connection(db.reconUploads.filter((r) => !args.payroll_Id || r.payrollId === args.payroll_Id), args, reconNode)
  },
  deletePayroll: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(202004)) throw new Error('Sem permissão para eliminar folhas.')
    for (const p of db.payrolls.filter((x) => (input.ids as string[]).includes(x.uuid))) {
      if (!['PENDING_APPROVAL', 'REJECTED'].includes(p.status)) throw new Error(`A folha ${p.name} já foi aprovada e não pode ser eliminada.`)
      p.isDeleted = true
    }
  }),
  closePayroll: ({ input }: { input: Args }) => startMutation(input, () => setPayrollStatus(input.ids, ['APPROVE_FOR_PAYMENT'], 'RECONCILED')),
  createInvoicePayment: ({ input }: { input: Args }) => startMutation(input, () => payInvoice('invoice', String(input.invoiceId ?? ''), input)),
  createBillPayment: ({ input }: { input: Args }) => startMutation(input, () => payInvoice('bill', String(input.billId ?? ''), input)),
  deleteBill: ({ input }: { input: Args }) => startMutation(input, () => deleteInvoices('bill', input)),
  deleteInvoice: ({ input }: { input: Args }) => startMutation(input, () => deleteInvoices('invoice', input)),
  invoice: (args: Args) => { requireRight(155101); return invoiceConnection('invoice', args) },
  bill: (args: Args) => { requireRight(155101); return invoiceConnection('bill', args) },
  paymentInvoice: (args: Args) => {
    const ids = (args.subjectIds as string[] | undefined) ?? []
    const rows = db.invoices.filter((i) => !ids.length || ids.includes(i.uuid)).flatMap((i) => pays(i).map((p, n) => ({ ...p, id: `pi-${p.id}`, payerRef: 'BISTP', payerName: null, reconciliationStatus: n % 2 ? 'A_0' : 'A_1' })))
    return connection(rows, args, (x) => x)
  },
  tiposEncaminhamento: (args: Args) => { requireRight(159000); return connection(sortBy(activeOnly(TIPOS_ENC, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]).map((x) => ({ ...pepBase, ...x })), args, (x) => x) },
  ticketInvolvedParties: (args: Args) => { requireRight(127000); return connection(sortBy(activeOnly(TICKET_INVOLVED, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, lookupNode as never) },
  ticketFlags: (args: Args) => { requireRight(127000); return connection(sortBy(activeOnly(TICKET_FLAGS, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, lookupNode as never) },
  createEncaminhamento: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159031)) throw new Error('Sem permissão para registar encaminhamentos.')
    const sessao = db.sessoesPep.find((x) => x.uuid === input.sessaoId)
    if (!sessao) throw new Error('Sessão não encontrada.')
    const code = String(input.codigoEncaminhamento)
    if (db.encaminhamentos.some((e) => e.codigoEncaminhamento === code)) throw new Error(`Já existe o encaminhamento ${code}.`)
    db.encaminhamentos.unshift({ uuid: crypto.randomUUID(), sessaoId: sessao.uuid, familiaId: String(input.familiaId), nomeFamilia: String(input.nomeFamilia), codigoEncaminhamento: code, descricao: String(input.descricao),
      tipo: TIPOS_ENC.find((x) => x.id === input.tipoEncaminhamentoId)?.nome ?? '', status: (String(input.status ?? 'PEND')) as 'PEND', tecnico: pepUser(input.tecnicoResponsavelId) ?? '', dataEncaminhamento: new Date().toISOString().slice(0, 10), dataConclusao: null, observacoes: (input.observacoes as string) ?? null } as (typeof db.encaminhamentos)[number])
  }),
  updateEncaminhamento: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159031)) throw new Error('Sem permissão para editar encaminhamentos.')
    const e = db.encaminhamentos.find((x) => x.uuid === input.id) as ((typeof db.encaminhamentos)[number] & { observacoes?: string | null }) | undefined
    if (!e) throw new Error('Encaminhamento não encontrado.')
    if ('tipoEncaminhamentoId' in input) e.tipo = TIPOS_ENC.find((x) => x.id === input.tipoEncaminhamentoId)?.nome ?? ''
    if (input.status) { e.status = input.status as typeof e.status; e.dataConclusao = input.status === 'CONC' ? (e.dataConclusao ?? new Date().toISOString().slice(0, 10)) : null }
    if ('tecnicoResponsavelId' in input) e.tecnico = pepUser(input.tecnicoResponsavelId) ?? ''
    if ('observacoes' in input) e.observacoes = (input.observacoes as string) ?? null
  }),
  createRelatorioDistrital: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159081)) throw new Error('Sem permissão para relatórios distritais.')
    const distritoId = decodeLocationId(input.distritoId)
    if (db.relatoriosDistritais.some((r) => r.distritoId === distritoId && r.periodo === input.periodo && r.ano === input.ano)) throw new Error('Já existe um relatório deste distrito para este período.')
    const b = Number(String(input.periodo).slice(3)); const y = Number(input.ano)
    const end = new Date(Date.UTC(y, b * 2, 0)).toISOString().slice(0, 10)
    db.relatoriosDistritais.unshift({ ...pickNums(input), uuid: crypto.randomUUID(), distritoId: distritoId!, periodo: String(input.periodo), ano: y, periodoInicio: `${y}-${String(b * 2 - 1).padStart(2, '0')}-01`, periodoFim: end,
      coordenador: pepUser(input.coordenadorDistritalId) ?? 'admin', tecnicoAdm: pepUser(input.tecnicoAdministrativoId), observacoes: (input.observacoes as string) ?? null } as unknown as (typeof db.relatoriosDistritais)[number])
  }),
  updateRelatorioDistrital: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159081)) throw new Error('Sem permissão para relatórios distritais.')
    const r = db.relatoriosDistritais.find((x) => x.uuid === input.id)
    if (!r) throw new Error('Relatório não encontrado.')
    Object.assign(r, pickNums(input), 'observacoes' in input ? { observacoes: input.observacoes ?? null } : {})
  }),
  createRelatorioSupervisao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159081)) throw new Error('Sem permissão para relatórios de supervisão.')
    db.relatoriosSupervisao.unshift({ uuid: crypto.randomUUID(), distritoId: decodeLocationId(input.distritoId)!, periodo: String(input.periodo), ano: Number(input.ano), numeroSessoes: Number(input.numeroSessoes), numeroTecnicosFormadores: Number(input.numeroTecnicosFormadores), observacoes: (input.observacoes as string) ?? null, ...pickJson(input, SUP_JSON) })
  }),
  updateRelatorioSupervisao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159081)) throw new Error('Sem permissão para relatórios de supervisão.')
    const r = db.relatoriosSupervisao.find((x) => x.uuid === input.id)
    if (!r) throw new Error('Relatório não encontrado.')
    Object.assign(r, { periodo: input.periodo ?? r.periodo, ano: input.ano ?? r.ano, numeroSessoes: input.numeroSessoes ?? r.numeroSessoes, numeroTecnicosFormadores: input.numeroTecnicosFormadores ?? r.numeroTecnicosFormadores, observacoes: input.observacoes ?? null, ...pickJson(input, SUP_JSON), ...(input.distritoId ? { distritoId: decodeLocationId(input.distritoId) } : {}) })
  }),
  createRoteiroReuniao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159081)) throw new Error('Sem permissão para roteiros de reunião.')
    db.roteiros.unshift({ ...roteiroFields(input), uuid: crypto.randomUUID(), coordenador: pepUser(input.coordenadorNacionalId) ?? 'admin' } as (typeof db.roteiros)[number])
  }),
  updateRoteiroReuniao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159081)) throw new Error('Sem permissão para roteiros de reunião.')
    const r = db.roteiros.find((x) => x.uuid === input.id)
    if (!r) throw new Error('Roteiro não encontrado.')
    Object.assign(r, roteiroFields(input), input.coordenadorNacionalId ? { coordenador: pepUser(input.coordenadorNacionalId) } : {})
  }),
  modulosPep: (args: Args) => { requireRight(159000); return connection(sortBy(activeOnly(db.modulosPep as unknown as CatRow[], args), args.orderBy, (l, f) => l[f]) as typeof db.modulosPep, args, moduloNode) },
  presencasSessao: (args: Args) => {
    requireRight(159000)
    let list: Args[] = db.sessoesPep.flatMap((x) => { const n = sessaoNode(x); return (n.presencas as (a: Args) => { edges: { node: Record<string, unknown> }[] })({ first: 100 }).edges.map((e) => ({ ...e.node, sessao: n })) })
    if (args.estado) list = list.filter((p) => p.estado === args.estado)
    if (args.nomeFamilia_Icontains) { const q = norm(String(args.nomeFamilia_Icontains)); list = list.filter((p) => norm(String(p.nomeFamilia ?? '')).includes(q) || norm(String(p.familiaId)).includes(q)) }
    list.sort((a, b) => String((b.sessao as Args).dataSessao).localeCompare(String((a.sessao as Args).dataSessao)))
    return connection(list, args, (n) => n)
  },
  execucoesSessao: (args: Args) => {
    requireRight(159000)
    let list: Args[] = db.sessoesPep.flatMap((x) => { const n = sessaoNode(x); return n.execucao ? [{ ...(n.execucao as Args), sessao: n }] : [] })
    if (args.necessitaEncaminhamento != null) list = list.filter((e) => e.necessitaEncaminhamento === args.necessitaEncaminhamento)
    list.sort((a, b) => String(b.dataExecucao).localeCompare(String(a.dataExecucao)))
    return connection(list, args, (n) => n)
  },
  supervisoesSessao: (args: Args) => {
    requireRight(159000)
    let list: Args[] = db.sessoesPep.flatMap((x) => { const n = sessaoNode(x); return (n.supervisoes as (a: Args) => { edges: { node: Args }[] })({ first: 100 }).edges.map((e) => ({ ...e.node, sessao: n })) })
    if (args.necessitaEncaminhamento != null) list = list.filter((e) => e.necessitaEncaminhamento === args.necessitaEncaminhamento)
    list.sort((a, b) => String(b.dataSupervisao).localeCompare(String(a.dataSupervisao)))
    return connection(list, args, (n) => n)
  },
  sessoesPep: (args: Args) => {
    requireRight(159000)
    let list = [...db.sessoesPep]
    if (args.codigoSessao_Icontains) { const q = norm(String(args.codigoSessao_Icontains)); list = list.filter((x) => norm(x.codigoSessao).includes(q)) }
    if (args.distritoId) list = list.filter((x) => String(x.distritoId) === String(args.distritoId))
    if (args.moduloId) list = list.filter((x) => x.moduloId === args.moduloId)
    if (args.status) list = list.filter((x) => x.status === args.status)
    return connection(sortBy(list, args.orderBy, (x, f) => (x as unknown as Record<string, unknown>)[f]), args, sessaoNode)
  },
  createSessaoPep: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159021)) throw new Error('Sem permissão para planear sessões.')
    const code = String(input.codigoSessao)
    if (db.sessoesPep.some((x) => x.codigoSessao === code)) throw new Error(`Já existe uma sessão com o código ${code}.`)
    const g = db.gruposFamiliares.find((x) => x.uuid === input.grupoFamiliaId)
    if (!g) throw new Error('Grupo de famílias não encontrado.')
    const mod = db.modulosPep.find((m) => m.uuid === input.moduloId)
    db.sessoesPep.unshift({
      uuid: crypto.randomUUID(), codigoSessao: code, dataPlanejamento: String(input.dataPlanejamento), dataSessao: String(input.dataSessao), horaSessao: String(input.horaSessao),
      diaSemana: String(input.diaSemana), zona: String(input.zona), numeroFamilias: Number(input.numeroFamilias), tempoDeslocamento: Number(input.tempoDeslocamento ?? 0),
      temSupervisao: !!input.temSupervisao, status: 'PLAN', feedbackDocumentacao: String(input.feedbackDocumentacao), observacoes: null,
      mesModuloAnterior: (input.mesModuloAnterior as string) ?? null, distritoId: decodeLocationId(input.distritoId) ?? g.distritoId, moduloId: mod?.uuid ?? '', grupoId: g.uuid,
      formadores: ['admin'], hasPresencas: false, hasSupervisao: false,
    })
  }),
  createExecucaoSessao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159041)) throw new Error('Sem permissão para registar execuções.')
    const sessao = db.sessoesPep.find((x) => x.uuid === input.sessaoId)
    if (!sessao) throw new Error('Sessão não encontrada.')
    if (sessao.status === 'EXEC' || execucoes.has(sessao.uuid)) throw new Error('Esta sessão já tem execução registada.')
    for (const k of ['praticasPositivas', 'desafiosTransmissao', 'autoAvaliacaoPontosFortes', 'autoAvaliacaoPontosAtencao']) {
      const v = input[k]
      if (v != null && !Array.isArray(JSON.parse(String(v)))) throw new Error(`${k} deve ser uma lista.`)
    }
    const formador = db.adminUsers.find((u) => relayId('UserGQLType', u.uuid) === input.formadorId || u.uuid === input.formadorId)?.username ?? 'admin'
    execucoes.set(sessao.uuid, { ...input, formador, date: new Date().toISOString().slice(0, 19) })
    sessao.status = 'EXEC'
  }),
  createSupervisaoSessao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159051)) throw new Error('Sem permissão para registar supervisões.')
    const sessao = db.sessoesPep.find((x) => x.uuid === input.sessaoId)
    if (!sessao) throw new Error('Sessão não encontrada.')
    if (!input.identificadorGrupo) throw new Error('Identificador do grupo é obrigatório')
    const supervisor = db.adminUsers.find((u) => relayId('UserGQLType', u.uuid) === input.supervisorId || u.uuid === input.supervisorId)?.username ?? 'admin'
    supervisoes.set(sessao.uuid, [...(supervisoes.get(sessao.uuid) ?? []), { ...input, id: crypto.randomUUID(), supervisor }])
    sessao.hasSupervisao = true
  }),
  registrarPresencasBatch: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159031)) throw new Error('Sem permissão para registar presenças.')
    const sessao = db.sessoesPep.find((x) => x.uuid === input.sessaoId)
    if (!sessao) throw new Error('Sessão não encontrada.')
    const items = input.presencas as unknown as Args[]
    for (const it of items) {
      if (!['PRES', 'FALT', 'ENCA', 'MIGR'].includes(String(it.estado))) throw new Error(`Família ${it.nomeFamilia ?? it.familiaId}: estado inválido.`)
      if (it.estado === 'ENCA' && !it.tipoEncaminhamentoId) throw new Error(`Família ${it.nomeFamilia ?? it.familiaId}: tipo de encaminhamento é obrigatório.`)
    }
    for (const it of items) {
      db.presencas = db.presencas.filter((p) => !(p.sessaoId === sessao.uuid && p.familiaId === it.familiaId))
      db.presencas.push({ uuid: crypto.randomUUID(), sessaoId: sessao.uuid, familiaId: String(it.familiaId), nomeFamilia: String(it.nomeFamilia ?? ''), estado: String(it.estado), codigoEncaminhamento: (it.codigoEncaminhamento as string) ?? null })
    }
    sessao.hasPresencas = true
  }),
  createPresencaSessao: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159031)) throw new Error('Sem permissão para registar presenças.')
    const sessao = db.sessoesPep.find((x) => x.uuid === input.sessaoId)
    if (!sessao) throw new Error('Sessão não encontrada.')
    if (db.presencas.some((p) => p.sessaoId === sessao.uuid && p.familiaId === input.familiaId)) throw new Error('Esta família já tem presença registada nesta sessão.')
    const estado = String(input.estado ?? 'PRES')
    db.presencas.push({ uuid: crypto.randomUUID(), sessaoId: sessao.uuid, familiaId: String(input.familiaId), nomeFamilia: String(input.nomeFamilia ?? ''), estado, codigoEncaminhamento: (input.codigoEncaminhamento as string) ?? null })
    sessao.hasPresencas = true
  }),
  updateSessaoPep: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159022)) throw new Error('Sem permissão para editar sessões.')
    const x = db.sessoesPep.find((s) => s.uuid === input.id)
    if (!x) throw new Error('Sessão não encontrada.')
    for (const k of ['dataSessao', 'diaSemana', 'horaSessao', 'zona', 'numeroFamilias', 'tempoDeslocamento', 'temSupervisao', 'status', 'feedbackDocumentacao', 'observacoes'] as const) if (input[k] !== undefined) (x as Record<string, unknown>)[k] = input[k]
  }),
  deleteSessaoPep: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159022)) throw new Error('Sem permissão para eliminar sessões.')
    db.sessoesPep = db.sessoesPep.filter((s) => s.uuid !== input.id)
  }),
  sessaoPep: ({ id }: Args) => { requireRight(159000); const x = db.sessoesPep.find((s) => s.uuid === relayUuid(String(id))); return x ? sessaoNode(x) : null },
  gruposFamiliares: (args: Args) => {
    requireRight(159000)
    let list = [...db.gruposFamiliares]
    if (args.nome_Icontains) { const q = norm(String(args.nome_Icontains)); list = list.filter((g) => norm(g.nome).includes(q) || norm(g.codigo).includes(q)) }
    if (args.distritoId) list = list.filter((g) => g.distritoId === decodeLocationId(args.distritoId))
    if (args.ativo != null) list = list.filter((g) => g.ativo === args.ativo)
    return connection(list, args, grupoNode)
  },
  createGrupoFamiliar: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159071)) throw new Error('Sem permissão para gerir grupos.')
    const d = db.locations.find((l) => l.legacyId === decodeLocationId(input.distritoId))
    if (!d) throw new Error('Distrito não encontrado.')
    const n = db.gruposFamiliares.filter((g) => g.distritoId === d.legacyId).length
    db.gruposFamiliares.push({ uuid: crypto.randomUUID(), codigo: `${d.code}-G${String.fromCharCode(65 + n)}`, nome: String(input.nome), distritoId: d.legacyId, localidadeId: input.localidadeId ? decodeLocationId(input.localidadeId)! : d.legacyId, numeroFamilias: (input.numeroFamilias as number) ?? 0, ativo: input.ativo !== false })
  }),
  updateGrupoFamiliar: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159071)) throw new Error('Sem permissão para gerir grupos.')
    const g = db.gruposFamiliares.find((x) => x.uuid === input.id)
    if (!g) throw new Error('Grupo não encontrado.')
    Object.assign(g, { nome: String(input.nome), distritoId: decodeLocationId(input.distritoId) ?? g.distritoId, localidadeId: input.localidadeId ? decodeLocationId(input.localidadeId) : g.distritoId, numeroFamilias: (input.numeroFamilias as number) ?? 0, ativo: input.ativo !== false })
  }),
  deleteGrupoFamiliar: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159071)) throw new Error('Sem permissão para gerir grupos.')
    if (db.sessoesPep.some((s) => s.grupoId === input.id)) throw new Error('O grupo tem sessões associadas e não pode ser eliminado.')
    db.gruposFamiliares = db.gruposFamiliares.filter((x) => x.uuid !== input.id)
  }),
  encaminhamentosSessao: (args: Args) => {
    requireRight(159000)
    let list = [...db.encaminhamentos]
    if (args.nomeFamilia_Icontains) { const q = norm(String(args.nomeFamilia_Icontains)); list = list.filter((e) => norm(e.nomeFamilia).includes(q) || norm(e.codigoEncaminhamento).includes(q)) }
    if (args.status) list = list.filter((e) => e.status === args.status)
    return connection(sortBy(list, args.orderBy, (e, f) => (e as unknown as Record<string, unknown>)[f]), args, (e) => ({
      ...pepBase, ...e, id: e.uuid, observacoes: (e as { observacoes?: string | null }).observacoes ?? null, tipoEncaminhamento: e.tipo ? { id: TIPOS_ENC.find((x) => x.nome === e.tipo)?.id ?? e.tipo, nome: e.tipo } : null, tecnicoResponsavel: e.tecnico ? userNode(e.tecnico) : null,
      sessao: () => sessaoNode(db.sessoesPep.find((x) => x.uuid === e.sessaoId)!),
    }))
  },
  relatoriosDistritais: (args: Args) => {
    requireRight(159000)
    const list = db.relatoriosDistritais.filter((r) => !args.ano || r.ano === args.ano)
    return connection(list, args, (r) => ({ ...pepBase, numeroLocalidadesAtendidas: 0, numeroFamiliasAtendidas: 0, numeroTecnicosFormadores: 0, numeroFamiliasMigraram: 0, numeroSessoesPerdidas: 0, observacoes: null, dadosTecnicos: '[]', dadosEncaminhamentos: '[]', ...r, id: r.uuid, distrito: locNodeById(r.distritoId), coordenadorDistrital: userNode(r.coordenador), tecnicoAdministrativo: (r as { tecnicoAdm?: string }).tecnicoAdm ? userNode((r as { tecnicoAdm?: string }).tecnicoAdm!) : null, percentualSessoes: ((r.numeroSessoesConduzidas / (r.numeroSessoesEsperadas || 1)) * 100).toFixed(1), percentualFamilias: ((r.numeroFamiliasPresentes / (r.numeroFamiliasEsperadas || 1)) * 100).toFixed(1) }))
  },
  roteirosReuniaoBimestral: (args: Args) => { requireRight(159000); return connection(sortBy([...db.roteiros], ['-dataReuniao'], (x, f) => (x as unknown as Record<string, unknown>)[f]), args, (r) => ({ ...pepBase, oportunidadesMelhoria: null, apreciacaoRelatorios: null, planoAcao: null, proximaReuniao: null, participantes: '[]', participantesManuais: '[]', resumoDaAgenda: '[]', ...r, id: r.uuid, coordenadorNacional: userNode(r.coordenador) })) },
  relatoriosSupervisaoBimestral: (args: Args) => {
    requireRight(159000)
    const list = db.relatoriosSupervisao.filter((r) => !args.ano || r.ano === args.ano)
    return connection(list, args, (r) => ({ ...pepBase, supervisores: '[]', avaliacoesTecnicos: '[]', sessoesPep: '[]', modulosDificuldade: '[]', ...r, id: r.uuid, distrito: locNodeById(r.distritoId) }))
  },
  escolas: (args: Args) => { requireAnyRight(SCHOOL_READ); return connection(sortBy(activeOnly(db.escolas, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, (e) => escolaNode(e.uuid)!) },
  createEscola: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159012, 'gerir escolas')
    if (input.codigo && db.escolas.some((e) => e.codigo === input.codigo)) throw new Error(`Já existe uma escola com o código ${String(input.codigo)}.`)
    db.escolas.push({ uuid: crypto.randomUUID(), ...escolaFields(input) } as (typeof db.escolas)[number])
  }),
  updateEscola: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159012, 'gerir escolas')
    const e = db.escolas.find((x) => x.uuid === input.id)
    if (!e) throw new Error('Escola não encontrada.')
    Object.assign(e, escolaFields(input))
  }),
  deleteEscola: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159012, 'eliminar escolas')
    if (db.alunos.some((a) => !a.isDeleted && (a as { escolaId?: string }).escolaId === input.id)) throw new Error('Há alunos nesta escola: desative-a em vez de a eliminar.')
    const i = db.escolas.findIndex((x) => x.uuid === input.id)
    if (i < 0) throw new Error('Escola não encontrada.')
    db.escolas.splice(i, 1)
  }),
  classes: (args: Args) => { requireAnyRight(SCHOOL_READ); return connection(sortBy(activeOnly(db.classes, args), args.orderBy, (l, f) => (l as unknown as Record<string, unknown>)[f]), args, classeNode) },
  createDisciplina: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159013, 'gerir disciplinas')
    if (db.disciplinas.some((d) => norm(d.nome) === norm(String(input.nome)))) throw new Error(`Já existe a disciplina ${String(input.nome)}.`)
    db.disciplinas.push({ uuid: crypto.randomUUID(), nome: String(input.nome), nivel: input.nivel as 'BASICA', quantidadeFaltasAceitaveis: (input.quantidadeFaltasAceitaveis as number) ?? 0, ativo: input.ativo ?? true } as (typeof db.disciplinas)[number])
  }),
  updateDisciplina: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159013, 'gerir disciplinas')
    const d = db.disciplinas.find((x) => x.uuid === input.id)
    if (!d) throw new Error('Disciplina não encontrada.')
    Object.assign(d, Object.fromEntries(['nome', 'nivel', 'ativo', 'quantidadeFaltasAceitaveis'].filter((k) => k in input).map((k) => [k, input[k]])))
  }),
  deleteDisciplina: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159013, 'gerir disciplinas')
    if (db.classes.some((c) => c.disciplinas.includes(String(input.id)))) throw new Error('A disciplina está associada a classes: retire-a primeiro das classes ou desative-a.')
    const i = db.disciplinas.findIndex((x) => x.uuid === input.id)
    if (i < 0) throw new Error('Disciplina não encontrada.')
    db.disciplinas.splice(i, 1)
  }),
  createClasse: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159013, 'gerir classes')
    if (db.classes.some((c) => c.codigo === input.codigo)) throw new Error(`Já existe uma classe com o código ${String(input.codigo)}.`)
    db.classes.push({ uuid: crypto.randomUUID(), codigo: String(input.codigo), nome: String(input.nome), nivel: String(input.nivel ?? 'OUTRO'), ordem: Number(input.ordem ?? db.classes.length + 1), ativo: input.ativo ?? true, ...classeLinks(input) } as (typeof db.classes)[number])
  }),
  updateClasse: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159013, 'gerir classes')
    const c = db.classes.find((x) => x.uuid === input.id)
    if (!c) throw new Error('Classe não encontrada.')
    if (input.codigo && db.classes.some((x) => x !== c && x.codigo === input.codigo)) throw new Error(`Já existe uma classe com o código ${String(input.codigo)}.`)
    Object.assign(c, Object.fromEntries(['codigo', 'nome', 'nivel', 'ordem', 'ativo'].filter((k) => k in input && input[k] != null).map((k) => [k, input[k]])), input.disciplinas ? classeLinks(input) : {})
  }),
  deleteClasse: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159013, 'gerir classes')
    if (db.alunos.some((a) => !a.isDeleted && (a as { classeId?: string }).classeId === input.id)) throw new Error('Há alunos nesta classe: desative-a em vez de a eliminar.')
    const i = db.classes.findIndex((x) => x.uuid === input.id)
    if (i < 0) throw new Error('Classe não encontrada.')
    db.classes.splice(i, 1)
  }),
  coordenacoesDistritais: (args: Args) => { requireRight(159000); return connection(activeOnly(COORDS, args), args, coordNode) },
  coordenacaoDistrital: ({ id }: Args) => { requireRight(159000); const c = COORDS.find((x) => x.uuid === id); return c ? coordNode(c) : null },
  createCoordenacaoDistrital: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159121, 'gerir coordenações distritais')
    const distritoId = decodeLocationId(input.distritoId)!
    if ((input.ativo ?? true) && COORDS.some((c) => c.ativo && c.distritoId === distritoId)) throw new Error('Este distrito já tem uma coordenação ativa.')
    COORDS.push({ uuid: crypto.randomUUID(), distritoId, ...coordFields(input), ativo: (input.ativo as boolean) ?? true } as Coord)
  }),
  updateCoordenacaoDistrital: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159121, 'gerir coordenações distritais')
    const c = COORDS.find((x) => x.uuid === input.id)
    if (!c) throw new Error('Coordenação não encontrada.')
    if (input.ativo && !c.ativo && COORDS.some((x) => x.ativo && x.distritoId === c.distritoId)) throw new Error('Este distrito já tem uma coordenação ativa.')
    Object.assign(c, coordFields(input), 'ativo' in input ? { ativo: input.ativo } : {})
  }),
  deleteCoordenacaoDistrital: ({ input }: { input: Args }) => startMutation(input, () => {
    needRight(159122, 'eliminar coordenações distritais')
    const i = COORDS.findIndex((x) => x.uuid === input.id)
    if (i < 0) throw new Error('Coordenação não encontrada.')
    COORDS.splice(i, 1)
  }),
  disciplinas: (args: Args) => {
    requireAnyRight(SCHOOL_READ)
    return connection(db.disciplinas.filter((d) => !args.nivel || d.nivel === args.nivel), args, disciplinaNode)
  },
  alunos: (args: Args) => {
    requireAnyRight(SCHOOL_READ)
    let list = db.alunos.filter((a) => !a.isDeleted)
    if (args.search) { const q = norm(String(args.search)); list = list.filter((a) => norm(alunoName(a)).includes(q) || norm(a.idDaCrianca ?? '').includes(q)) }
    if (args.nia) { const q = String(args.nia).toLowerCase(); list = list.filter((a) => (alunoNia(a) ?? '').toLowerCase() === q) }
    if (args.sexo) list = list.filter((a) => a.sexo === args.sexo)
    if (args.distritoId) list = list.filter((a) => a.distritoId === decodeLocationId(args.distritoId))
    if (args.escolaId) list = list.filter((a) => a.escolaId === args.escolaId)
    if (args.escolaridadeActual) list = list.filter((a) => a.escolaridadeActual === args.escolaridadeActual)
    if (args.ativo != null) list = list.filter((a) => a.ativo === args.ativo)
    list.sort((a, b) => alunoName(a).localeCompare(alunoName(b), 'pt'))
    return connection(list, args, alunoNode)
  },
  aluno: ({ id }: Args) => { requireAnyRight(SCHOOL_READ); const a = db.alunos.find((x) => x.uuid === id && !x.isDeleted); return a ? alunoNode(a) : null },
  createAluno: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159061)) throw new Error('Sem permissão para gerir alunos.')
    let individualId = input.individualId ? String(input.individualId) : null
    if (!individualId && (!input.firstName || !input.lastName || !input.dob)) throw new Error('Nome, Apelido e Data de Nascimento são obrigatórios quando não se fornece um Individual existente.')
    if (individualId && !db.individuals.some((i) => i.uuid === individualId)) throw new Error('Indivíduo não encontrado.')
    if (individualId && db.alunos.some((a) => a.individualId === individualId && !a.isDeleted)) throw new Error('Este indivíduo já está registado como aluno.')
    if (!individualId) {
      // the backend creates the Individual when none is given
      const tpl = db.individuals[0]
      individualId = crypto.randomUUID()
      db.individuals.unshift({ ...tpl, uuid: individualId, firstName: String(input.firstName), lastName: String(input.lastName), dob: String(input.dob) })
    }
    const nextCr = Math.max(0, ...db.alunos.map((a) => Number((a.idDaCrianca ?? '').replace(/\D/g, '')) || 0)) + 1
    db.alunos.unshift({
      uuid: crypto.randomUUID(), individualId, idMembroCrianca: (input.idMembroCrianca as string) ?? null, idDaCrianca: `CR-${String(nextCr).padStart(5, '0')}`,
      nomeEncarregado: (input.nomeEncarregado as string) ?? null, sexo: ((input.sexo as string) ?? 'I') as 'M' | 'F' | 'I', distritoId: decodeLocationId(input.distritoId) ?? 0, localidade: null,
      pontoReferencia: (input.pontoReferencia as string) ?? null, meioResidencia: (input.meioResidencia as string) ?? null, escolaId: String(input.escolaId ?? ''),
      escolaridadeActual: String(input.escolaridadeActual ?? ''), classeId: (input.classeId as string) ?? null, classeQueFrequentaId: (input.classeQueFrequentaId as string) ?? null,
      dadosEscolaresCorrectos: input.dadosEscolaresCorrectos !== false, anoLectivo: '2026/2027', ativo: input.ativo !== false, isDeleted: false,
      firstName: (input.firstName as string) ?? null, lastName: (input.lastName as string) ?? null, dob: (input.dob as string) ?? null,
    })
  }),
  updateAluno: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159061)) throw new Error('Sem permissão para gerir alunos.')
    const a = db.alunos.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!a) throw new Error('Aluno não encontrado.')
    const map: Record<string, string> = { idMembroCrianca: 'idMembroCrianca', idDaCrianca: 'idDaCrianca', nomeEncarregado: 'nomeEncarregado', sexo: 'sexo', pontoReferencia: 'pontoReferencia', meioResidencia: 'meioResidencia', escolaId: 'escolaId', escolaridadeActual: 'escolaridadeActual', classeId: 'classeId', classeQueFrequentaId: 'classeQueFrequentaId', dadosEscolaresCorrectos: 'dadosEscolaresCorrectos', ativo: 'ativo' }
    for (const [k, f] of Object.entries(map)) if (k in input) (a as unknown as Record<string, unknown>)[f] = input[k]
    if ('distritoId' in input) a.distritoId = decodeLocationId(input.distritoId) ?? a.distritoId
  }),
  changeIndividualGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    const target = db.groups.find((g) => g.uuid === input.targetGroupId && !g.isDeleted)
    if (!target) throw new Error('Agregado não encontrado.')
    const current = memberships(String(input.individualId))
    if (current.some((m) => m.role === 'HEAD')) throw new Error('individual_is_head')
    // Mock: every household counts as having an active benefit plan, so the confirmation step always shows.
    if (!input.allowBeneficiaryGroup) throw new Error('group_has_active_beneficiary')
    current.forEach((m) => { m.isDeleted = true })
    db.memberships.push({ uuid: crypto.randomUUID(), groupId: target.uuid, individualId: String(input.individualId), role: 'OTHER_RELATIVE', recipientType: null, jsonExt: {}, isDeleted: false } as (typeof db.memberships)[number])
  }),
  deleteAluno: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159062)) throw new Error('Sem permissão para eliminar alunos.')
    const a = db.alunos.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!a) throw new Error('Aluno não encontrado.')
    if (db.modulosEducacionais.some((m) => m.alunoId === a.uuid && !m.isDeleted)) throw new Error('Este aluno tem registos de assiduidade. Elimine-os primeiro ou desative o aluno.')
    a.isDeleted = true
  }),
  modulosEducacionais: (args: Args) => {
    requireAnyRight(SCHOOL_READ)
    let list = db.modulosEducacionais.filter((m) => !m.isDeleted)
    if (args.search) { const q = norm(String(args.search)); list = list.filter((m) => norm(m.nome).includes(q)) }
    if (args.escolaId) list = list.filter((m) => m.escolaId === args.escolaId)
    if (args.distritoId) list = list.filter((m) => m.distritoId === decodeLocationId(args.distritoId))
    if (args.faixaDeFaltas) list = list.filter((m) => m.faixaDeFaltas === args.faixaDeFaltas)
    list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
    return connection(list, args, moduloEducacionalNode)
  },
  moduloEducacional: ({ id }: Args) => { requireAnyRight(SCHOOL_READ); const m = db.modulosEducacionais.find((x) => x.uuid === id && !x.isDeleted); return m ? moduloEducacionalNode(m) : null },
  createModuloEducacional: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159061)) throw new Error('Sem permissão para registar assiduidade.')
    const a = db.alunos.find((x) => (x.uuid === input.alunoId || x.uuid === relayUuid(String(input.alunoId))) && !x.isDeleted)
    if (!a) throw new Error('Escolha um aluno.')
    const ano = Number(input.anoRegisto ?? new Date().getFullYear())
    if (db.modulosEducacionais.some((m) => m.alunoId === a.uuid && m.anoRegisto === ano && !m.isDeleted)) throw new Error(`Este aluno já tem registo de assiduidade em ${ano}.`)
    const faltas = readFaltas(input)
    db.modulosEducacionais.unshift({
      uuid: crypto.randomUUID(), individualId: a.individualId, nome: String(input.nome), idade: (input.idade as number) ?? 0, sexo: a.sexo, anoRegisto: ano,
      nomeEncarregado: (input.nomeEncarregado as string) ?? null, faixaDeFaltas: faixaFor(faltas), aproveitamento: 'A_5', dadosEscolaresCorrectos: input.dadosEscolaresCorrectos !== false,
      escolaId: String(input.escolaActualId ?? input.escolaId ?? a.escolaId), distritoId: a.distritoId, classe: db.classes.find((c) => c.uuid === (input.classeQueFrequentaId ?? a.classeQueFrequentaId))?.nome ?? '—',
      alunoId: a.uuid, observacoes: (input.observacoes as string) ?? null, faltas, isDeleted: false,
    })
  }),
  updateModuloEducacional: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159061)) throw new Error('Sem permissão para registar assiduidade.')
    const m = db.modulosEducacionais.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!m) throw new Error('Registo não encontrado.')
    if (input.nome != null && !String(input.nome).trim()) throw new Error('O nome é obrigatório.')
    if (input.nome) m.nome = String(input.nome)
    if ('observacoes' in input) m.observacoes = (input.observacoes as string) ?? null
    if (input.anoRegisto) m.anoRegisto = Number(input.anoRegisto)
    if ('dadosEscolaresCorrectos' in input) m.dadosEscolaresCorrectos = !!input.dadosEscolaresCorrectos
    if (input.disciplinasBasicas || input.disciplinasAvancadas) { m.faltas = readFaltas(input); m.faixaDeFaltas = faixaFor(m.faltas) }
  }),
  deleteModuloEducacional: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(159062)) throw new Error('Sem permissão para eliminar registos.')
    const m = db.modulosEducacionais.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!m) throw new Error('Registo não encontrado.')
    m.isDeleted = true
  }),
  modulesPermissions: () => { requireRight(122001); return { modulePermsList: MODULE_PERMISSIONS.map((m) => ({ moduleName: m.moduleName, permissions: m.permissions.map(([permsName, permsValue]) => ({ permsName, permsValue })) })) } },
  role: (args: Args) => {
    requireRight(122001)
    let list = db.roles.filter((r) => !r.isDeleted)
    if (args.uuid) list = list.filter((r) => r.uuid === args.uuid)
    if (args.str) { const q = norm(String(args.str)); list = list.filter((r) => norm(r.name).includes(q) || norm(r.altLanguage ?? '').includes(q)) }
    if (args.isBlocked != null) list = list.filter((r) => r.isBlocked === args.isBlocked)
    if (args.isSystem != null) list = list.filter((r) => (r.isSystem > 0) === args.isSystem)
    list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt'))
    return connection(list, args, roleNode)
  },
  roleRight: (args: Args) => {
    requireRight(122001)
    const r = db.roles.find((x) => x.uuid === args.role_Uuid && !x.isDeleted)
    return connection(r ? r.rights : [], args, (rightId) => ({ id: btoa(`RoleRightGQLType:${r!.legacyId}-${rightId}`), rightId, validityFrom: r!.validityFrom, validityTo: null, legacyId: null, auditUserId: 1, role: null }))
  },
  createRole: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(122002)
    const name = String(input.name ?? '').trim()
    if (!name) throw new Error('O nome é obrigatório.')
    if (db.roles.some((r) => !r.isDeleted && norm(r.name) === norm(name))) throw new Error(`Já existe um perfil com o nome "${name}".`)
    db.roles.push({ uuid: crypto.randomUUID(), legacyId: Math.max(...db.roles.map((r) => r.legacyId)) + 1, name, altLanguage: (input.altLanguage as string) || null, isSystem: 0,
      isBlocked: !!input.isBlocked, rights: [...new Set((input.rightsId as number[]) ?? [])], validityFrom: new Date().toISOString().slice(0, 19), isDeleted: false, users: 0 })
  }),
  updateRole: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(122003)
    const r = db.roles.find((x) => x.uuid === input.uuid && !x.isDeleted)
    if (!r) throw new Error('Perfil não encontrado.')
    const name = String(input.name ?? '').trim()
    if (!name) throw new Error('O nome é obrigatório.')
    if (db.roles.some((x) => x !== r && !x.isDeleted && norm(x.name) === norm(name))) throw new Error(`Já existe um perfil com o nome "${name}".`)
    r.name = name; r.altLanguage = (input.altLanguage as string) || null; r.isBlocked = !!input.isBlocked
    if (input.rightsId) r.rights = [...new Set(input.rightsId as number[])]
  }),
  duplicateRole: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(122005)
    const src = db.roles.find((x) => x.uuid === input.uuid && !x.isDeleted)
    if (!src) throw new Error('Perfil não encontrado.')
    const name = String(input.name ?? '').trim()
    if (db.roles.some((r) => !r.isDeleted && norm(r.name) === norm(name))) throw new Error(`Já existe um perfil com o nome "${name}".`)
    db.roles.push({ ...src, uuid: crypto.randomUUID(), legacyId: Math.max(...db.roles.map((r) => r.legacyId)) + 1, name, altLanguage: (input.altLanguage as string) || null, isSystem: 0,
      isBlocked: !!input.isBlocked, rights: [...new Set((input.rightsId as number[]) ?? src.rights)], users: 0 })
  }),
  deleteRole: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(122004)
    for (const uuid of (input.uuids as string[]) ?? []) {
      const r = db.roles.find((x) => x.uuid === uuid && !x.isDeleted)
      if (!r) throw new Error('Perfil não encontrado.')
      if (r.isSystem > 0) throw new Error(`"${r.name}" é um perfil de sistema e não pode ser eliminado.`)
      if (r.users > 0) throw new Error(`"${r.name}" está atribuído a ${r.users} utilizadores. Retire-o dos utilizadores antes de eliminar.`)
      r.isDeleted = true
    }
  }),
  users: (args: Args) => {
    requireRight()
    let list = db.adminUsers.filter((u) => args.showDeleted ? u.isDeleted : !u.isDeleted)
    if (args.str) { const q = norm(String(args.str)); list = list.filter((u) => norm(`${u.username} ${u.otherNames} ${u.lastName} ${u.email ?? ''}`).includes(q)) }
    if (args.roleId) list = list.filter((u) => u.roleIds.includes(Number(args.roleId)))
    if (args.districtId) list = list.filter((u) => u.districtIds.includes(Number(args.districtId)))
    if (args.id) list = list.filter((u) => relayId('UserGQLType', u.uuid) === args.id || u.uuid === args.id)
    list = [...list].sort((a, b) => `${a.lastName} ${a.otherNames}`.localeCompare(`${b.lastName} ${b.otherNames}`, 'pt'))
    return connection(list, args, adminUserNode)
  },
  createUser: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(121702)
    const username = String(input.username ?? '').trim()
    if (!username) throw new Error('O nome de utilizador é obrigatório.')
    if (db.adminUsers.some((u) => !u.isDeleted && u.username.toLowerCase() === username.toLowerCase())) throw new Error(`O nome de utilizador "${username}" já existe.`)
    if (!input.password) throw new Error('A palavra-passe é obrigatória.')
    db.adminUsers.push({ uuid: crypto.randomUUID(), iUserId: Math.max(...db.adminUsers.map((u) => u.iUserId)) + 1, username, otherNames: String(input.otherNames), lastName: String(input.lastName),
      email: (input.email as string) || null, phone: (input.phone as string) || null, languageId: String(input.language ?? 'pt'), roleIds: (input.roles as number[]) ?? [], districtIds: (input.districts as number[]) ?? [], lastLogin: null, isDeleted: false })
  }),
  updateUser: ({ input }: { input: Args }) => startMutation(input, () => {
    requireRight(121703)
    const u = db.adminUsers.find((x) => (x.uuid === input.uuid || relayId('UserGQLType', x.uuid) === input.uuid) && !x.isDeleted)
    if (!u) throw new Error('Utilizador não encontrado.')
    const username = String(input.username ?? '').trim()
    if (db.adminUsers.some((x) => x !== u && !x.isDeleted && x.username.toLowerCase() === username.toLowerCase())) throw new Error(`O nome de utilizador "${username}" já existe.`)
    Object.assign(u, { username, otherNames: String(input.otherNames), lastName: String(input.lastName), email: (input.email as string) || null, phone: (input.phone as string) || null, languageId: String(input.language ?? u.languageId) })
    if (input.roles) u.roleIds = input.roles as number[]
    if (input.districts) u.districtIds = input.districts as number[]
  }),
  deleteUser: ({ input }: { input: Args }) => startMutation(input, () => {
    const me = requireRight(121704)
    for (const id of (input.uuids as string[]) ?? []) {
      const u = db.adminUsers.find((x) => (x.uuid === id || relayId('UserGQLType', x.uuid) === id) && !x.isDeleted)
      if (!u) throw new Error('Utilizador não encontrado.')
      if (u.username === me.username) throw new Error('Não pode eliminar o seu próprio utilizador.')
      u.isDeleted = true
    }
  }),
  workflow: ({ group, name }: Args) => { requireRight(); return WORKFLOWS.filter((w) => (!group || w.group === group) && (!name || w.name === name)) },
  individualDataUploadHistory: (args: Args) => { requireRight(159001); return connection(db.uploads.filter((u) => u.kind === 'individual'), args, uploadHistoryNode) },
  beneficiaryDataUploadHistory: (args: Args) => {
    requireRight(160001)
    const plan = args.benefitPlan_Id ? String(args.benefitPlan_Id) : null
    return connection(db.uploads.filter((u) => u.kind === 'beneficiary' && (!plan || u.planId === plan)), args, uploadHistoryNode)
  },
  globalSearch: ({ term, first }: Args) => {
    requireRight()
    const q = norm(String(term))
    const max = Number(first ?? 10)
    const inds = db.individuals
      .filter((i) => !i.isDeleted && [`${i.firstName} ${i.lastName}`, (i.jsonExt as Record<string, unknown>).vulgo, (i.jsonExt as Record<string, unknown>).num_doc_id].some((v) => v && norm(String(v)).includes(q)))
      .slice(0, max)
      .map((i) => ({ type: 'individual', id: i.uuid, uuid: i.uuid, label: `${i.firstName} ${i.lastName}`, sublabel: [(i.jsonExt as Record<string, unknown>).vulgo && `“${String((i.jsonExt as Record<string, unknown>).vulgo)}”`, ancestors(i.locationId).find((l) => l.type === 'D')?.name].filter(Boolean).join(' · ') }))
    const grps = db.groups
      .filter((g) => !g.isDeleted && norm(g.code).includes(q))
      .slice(0, max)
      .map((g) => ({ type: 'group', id: g.uuid, uuid: g.uuid, label: g.code, sublabel: (() => { const h = headOf(g.uuid); return h ? `${h.firstName} ${h.lastName}` : null })() }))
    return [...grps, ...inds].slice(0, max)
  },

  // ----- mutations (async: logged, applied after a delay)
  createIndividual: ({ input }: { input: Args }) => {
    const user = requireRight(159002)
    const ext = typeof input.jsonExt === 'string' ? (JSON.parse(input.jsonExt) as Record<string, unknown>) : {}
    return startMutation(input, () => {
      checkUniqueIdNumber(ext)
      const now = new Date().toISOString()
      const ind: MockIndividual = {
        uuid: crypto.randomUUID(), firstName: String(input.firstName), lastName: String(input.lastName), dob: String(input.dob),
        nib: (input.nib as string) ?? null, jsonExt: ext, locationId: decodeLocationId(input.locationId), isDeleted: false, version: 1,
        dateCreated: now, dateUpdated: now, userCreated: user.username, userUpdated: user.username, clientMutationId: String(input.clientMutationId),
      }
      db.individuals.unshift(ind)
      db.history.set(ind.uuid, [])
      pushHistory(ind)
    })
  },
  updateIndividual: ({ input }: { input: Args }) => {
    const user = requireRight(159003)
    return startMutation(input, () => {
      const ind = db.individuals.find((i) => i.uuid === input.id && !i.isDeleted)
      if (!ind) throw new Error('Indivíduo não encontrado.')
      const ext = typeof input.jsonExt === 'string' ? (JSON.parse(input.jsonExt) as Record<string, unknown>) : ind.jsonExt
      checkUniqueIdNumber(ext, ind.uuid)
      Object.assign(ind, {
        firstName: input.firstName, lastName: input.lastName, dob: input.dob, nib: input.nib ?? null, jsonExt: ext,
        locationId: decodeLocationId(input.locationId) ?? ind.locationId, version: ind.version + 1, dateUpdated: new Date().toISOString(), userUpdated: user.username,
      })
      pushHistory(ind)
    })
  },
  createTipoEncaminhamento: (a: { input: Args }) => catalogCrud(() => TIPOS_ENC as unknown as CatRow[], 'um tipo de encaminhamento', 159014).create(a),
  updateTipoEncaminhamento: (a: { input: Args }) => catalogCrud(() => TIPOS_ENC as unknown as CatRow[], 'um tipo de encaminhamento', 159014).update(a),
  deleteTipoEncaminhamento: (a: { input: Args }) => catalogCrud(() => TIPOS_ENC as unknown as CatRow[], 'um tipo de encaminhamento', 159014).del(a),
  createTicketInvolvedParty: (a: { input: Args }) => catalogCrud(() => TICKET_INVOLVED as unknown as CatRow[], 'uma parte envolvida', 127002).create(a),
  updateTicketInvolvedParty: (a: { input: Args }) => catalogCrud(() => TICKET_INVOLVED as unknown as CatRow[], 'uma parte envolvida', 127002).update(a),
  deleteTicketInvolvedParty: (a: { input: Args }) => catalogCrud(() => TICKET_INVOLVED as unknown as CatRow[], 'uma parte envolvida', 127002).del(a),
  createTicketFlag: (a: { input: Args }) => catalogCrud(() => TICKET_FLAGS as unknown as CatRow[], 'um sinalizador', 127002).create(a),
  updateTicketFlag: (a: { input: Args }) => catalogCrud(() => TICKET_FLAGS as unknown as CatRow[], 'um sinalizador', 127002).update(a),
  deleteTicketFlag: (a: { input: Args }) => catalogCrud(() => TICKET_FLAGS as unknown as CatRow[], 'um sinalizador', 127002).del(a),
  createTicketCategory: (a: { input: Args }) => catalogCrud(() => db.ticketCategories as unknown as CatRow[], 'uma categoria', 127002).create(a),
  updateTicketCategory: (a: { input: Args }) => catalogCrud(() => db.ticketCategories as unknown as CatRow[], 'uma categoria', 127002).update(a),
  deleteTicketCategory: (a: { input: Args }) => catalogCrud(() => db.ticketCategories as unknown as CatRow[], 'uma categoria', 127002).del(a),
  createTicketChannel: (a: { input: Args }) => catalogCrud(() => db.ticketChannels as unknown as CatRow[], 'um canal', 127002).create(a),
  updateTicketChannel: (a: { input: Args }) => catalogCrud(() => db.ticketChannels as unknown as CatRow[], 'um canal', 127002).update(a),
  deleteTicketChannel: (a: { input: Args }) => catalogCrud(() => db.ticketChannels as unknown as CatRow[], 'um canal', 127002).del(a),
  createTicketPriority: (a: { input: Args }) => catalogCrud(() => db.ticketPriorities as unknown as CatRow[], 'uma prioridade', 127002).create(a),
  updateTicketPriority: (a: { input: Args }) => catalogCrud(() => db.ticketPriorities as unknown as CatRow[], 'uma prioridade', 127002).update(a),
  deleteTicketPriority: (a: { input: Args }) => catalogCrud(() => db.ticketPriorities as unknown as CatRow[], 'uma prioridade', 127002).del(a),
  createModuloPep: (a: { input: Args }) => catalogCrud(() => db.modulosPep as unknown as CatRow[], 'um módulo', 159011).create(a),
  updateModuloPep: (a: { input: Args }) => catalogCrud(() => db.modulosPep as unknown as CatRow[], 'um módulo', 159011).update(a),
  deleteModuloPep: (a: { input: Args }) => catalogCrud(() => db.modulosPep as unknown as CatRow[], 'um módulo', 159011).del(a),
  createGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(180002)) throw new Error('Sem permissão para criar agregados.')
    const code = String(input.code).trim()
    if (db.groups.some((g) => g.code === code && !g.isDeleted)) throw new Error(`Já existe um agregado com o código ${code}.`)
    const now = new Date().toISOString().slice(0, 19)
    const g = { uuid: crypto.randomUUID(), code, locationId: (input.locationId as number) ?? null, isDeleted: false, dateCreated: now, dateUpdated: now, jsonExt: {}, clientMutationId: String(input.clientMutationId) }
    for (const d of (input.individualsData as Args[]) ?? []) {
      if (d.role === 'HEAD' && memberships(String(d.individualId)).some((m) => m.role === 'HEAD')) throw new Error('Esta pessoa já é chefe de outro agregado.')
    }
    db.groups.unshift(g)
    for (const d of (input.individualsData as Args[]) ?? []) db.memberships.push({ uuid: crypto.randomUUID(), groupId: g.uuid, individualId: String(d.individualId), role: String(d.role ?? 'OTHER_RELATIVE'), recipientType: (d.recipientType as 'PRIMARY') ?? null, jsonExt: {}, isDeleted: false } as (typeof db.memberships)[number])
  }),
  updateGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(180003)) throw new Error('Sem permissão para editar agregados.')
    const g = db.groups.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!g) throw new Error('Agregado não encontrado.')
    if (input.code && db.groups.some((x) => x !== g && x.code === input.code && !x.isDeleted)) throw new Error(`Já existe um agregado com o código ${String(input.code)}.`)
    if (input.code) g.code = String(input.code)
    if (input.locationId != null) g.locationId = Number(input.locationId)
    g.dateUpdated = new Date().toISOString().slice(0, 19)
  }),
  deleteGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(180004)) throw new Error('Sem permissão para eliminar agregados.')
    for (const id of (input.ids as string[]) ?? []) {
      const g = db.groups.find((x) => x.uuid === id)
      if (!g) throw new Error('Agregado não encontrado.')
      g.isDeleted = true
      db.memberships.filter((m) => m.groupId === id).forEach((m) => { m.isDeleted = true })
    }
  }),
  addIndividualToGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(180003)) throw new Error('Sem permissão para editar agregados.')
    const gid = String(input.groupId), iid = String(input.individualId)
    if (!db.groups.some((g) => g.uuid === gid && !g.isDeleted)) throw new Error('Agregado não encontrado.')
    if (memberships(iid).some((m) => m.groupId === gid)) throw new Error('Esta pessoa já pertence a este agregado.')
    if (input.role === 'HEAD') setHead(gid, iid)
    db.memberships.push({ uuid: crypto.randomUUID(), groupId: gid, individualId: iid, role: String(input.role ?? 'OTHER_RELATIVE'), recipientType: (input.recipientType as 'PRIMARY') ?? null, jsonExt: {}, isDeleted: false } as (typeof db.memberships)[number])
  }),
  editIndividualInGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(180003)) throw new Error('Sem permissão para editar agregados.')
    const m = db.memberships.find((x) => x.uuid === input.id && !x.isDeleted)
    if (!m) throw new Error('Membro não encontrado.')
    if (m.role === 'HEAD' && input.role !== 'HEAD') throw new Error('O agregado ficaria sem chefe: escolha primeiro outro chefe.')
    if (input.role === 'HEAD' && m.role !== 'HEAD') setHead(m.groupId, m.individualId)
    m.role = String(input.role ?? m.role) as typeof m.role
    m.recipientType = ((input.recipientType as string) ?? null) as typeof m.recipientType
  }),
  removeIndividualFromGroup: ({ input }: { input: Args }) => startMutation(input, () => {
    if (!currentUser()?.rights.includes(180003)) throw new Error('Sem permissão para editar agregados.')
    for (const id of (input.ids as string[]) ?? []) {
      const m = db.memberships.find((x) => x.uuid === id && !x.isDeleted)
      if (!m) throw new Error('Membro não encontrado.')
      if (m.role === 'HEAD') throw new Error('Não é possível retirar o chefe do agregado: escolha primeiro outro chefe.')
      m.isDeleted = true
    }
  }),
  deleteIndividual: ({ input }: { input: Args }) => {
    requireRight(159004)
    return startMutation(input, () => {
      for (const id of (input.ids as string[]) ?? []) {
        const ind = db.individuals.find((i) => i.uuid === id)
        if (!ind) throw new Error('Indivíduo não encontrado.')
        if (memberships(id).some((m) => m.role === 'HEAD')) throw new Error(`${ind.firstName} ${ind.lastName} é chefe de agregado: atribua outro chefe antes de eliminar.`)
        ind.isDeleted = true
      }
    })
  },
  undoDeleteIndividual: ({ input }: { input: Args }) => {
    requireRight(159004)
    return startMutation(input, () => {
      for (const id of (input.ids as string[]) ?? []) {
        const ind = db.individuals.find((i) => i.uuid === id)
        if (!ind) throw new Error('Indivíduo não encontrado.')
        ind.isDeleted = false
      }
    })
  },
}

/** Dev helper: simulate an expired access token (the refresh cookie stays valid). */
export function expireAccessToken() {
  if (db.session) db.session.accessValid = false
}
