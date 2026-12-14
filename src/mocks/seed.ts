import { createAdminUsers, createRoles } from './roles'
import type { MockRecon, MockUpload } from './uploads'
/**
 * Deterministic fake data for the mock backend. Names and places are typical
 * of São Tomé e Príncipe; no real person's data is used.
 */
export interface MockLocation { legacyId: number; uuid: string; code: string; name: string; type: 'R' | 'D' | 'W' | 'V'; parentId: number | null }
export interface MockIndividual {
  uuid: string; firstName: string; lastName: string; dob: string; nib: string | null
  jsonExt: Record<string, unknown>; locationId: number | null
  isDeleted: boolean; version: number; dateCreated: string; dateUpdated: string
  userCreated: string; userUpdated: string; clientMutationId?: string
}
export interface MockGroup { uuid: string; code: string; jsonExt: Record<string, unknown>; locationId: number | null; isDeleted: boolean; dateCreated: string; dateUpdated: string; clientMutationId?: string }
export interface MockBenefitPlan {
  uuid: string; code: string; name: string; type: 'GROUP' | 'INDIVIDUAL'; dateValidFrom: string; dateValidTo: string | null
  maxBeneficiaries: number | null; ceilingPerBeneficiary: string | null; institution: string | null; description: string | null
  isDeleted: boolean; version: number; dateCreated: string; dateUpdated: string; userUpdated: string; clientMutationId?: string
}
export type BeneficiaryStatus = 'POTENTIAL' | 'ACTIVE' | 'GRADUATED' | 'SUSPENDED'
/** One row per (plan, group) or (plan, individual): `subjectId` is the group or individual uuid. */
export interface MockBeneficiary { uuid: string; planId: string; subjectId: string; status: BeneficiaryStatus; dateValidFrom: string; isDeleted: boolean }
export interface MockLookup { uuid: string; codigo: string; nome: string; ordem: number; parentId?: string | null }
export type TicketStatus = 'RECEIVED' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED' | 'CLOSED'
export interface MockTicket {
  uuid: string; code: string; title: string; description: string; status: TicketStatus; resolution: string | null; resolutionAgreements: string | null
  priorityId: string | null; categoryId: string | null; channelId: string | null; flagsId?: string | null
  reporterId: string | null; reporterName: string | null; reporterPhone: string | null; isAnonymous: boolean; involvesChildren: boolean
  dateOfIncident: string | null; dueDate: string | null; attendingStaff: string | null
  dateCreated: string; dateUpdated: string; userCreated: string; isDeleted: boolean; version: number; clientMutationId?: string
  reporterDob?: string | null; reporterGender?: string | null; reporterDistrictId?: string | null; reporterLocality?: string | null; reporterIdNumber?: string | null; reporterOtherContact?: string | null
  functionalAreaId?: string | null; admittedBy?: string | null; admissionDate?: string | null; rejectionReason?: string | null; resolutionDate?: string | null; resolvedBy?: string | null; involvedPartyIds?: string[]
}
export interface MockComment { uuid: string; ticketId: string; comment: string; isResolution: boolean; dateCreated: string; user: string }
export interface MockPaymentCycle { uuid: string; code: string; startDate: string; endDate: string; status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'; dateCreated: string }
export type PayrollStatus = 'PENDING_APPROVAL' | 'APPROVE_FOR_PAYMENT' | 'REJECTED' | 'RECONCILED'
export interface MockPayroll {
  uuid: string; name: string; planId: string; cycleId: string; status: PayrollStatus; paymentMethod: string; paymentPoint: string | null
  paymentDate: string | null; dateCreated: string; userCreated: string; isDeleted: boolean
}
export interface MockBenefit { uuid: string; payrollId: string; individualId: string; code: string; amount: string; status: string; receipt: string | null; paymentDate: string | null; jsonExt?: Record<string, unknown> }
export interface MockTask {
  uuid: string; source: string; entityId: string; entityString: string; status: 'RECEIVED' | 'ACCEPTED' | 'COMPLETED' | 'FAILED'
  businessEvent: string; businessStatus: Record<string, string>; businessData: Record<string, unknown>; dateCreated: string; userCreated: string
}
export interface MockInvoice {
  kind: 'invoice' | 'bill'; uuid: string; code: string; date: string; dateDue: string; datePayed: string | null; amountTotal: string
  status: number; subjectTypeName: string; subject: Record<string, unknown>; thirdpartyTypeName: string; thirdparty: Record<string, unknown>; paymentReference: string | null
}
export interface MockMembership { uuid: string; groupId: string; individualId: string; role: string; recipientType: 'PRIMARY' | 'SECONDARY' | null; jsonExt: Record<string, unknown>; isDeleted: boolean }

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createSeed(seed = 20261207) {
  const rnd = mulberry32(seed)
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]
  const int = (min: number, max: number) => min + Math.floor(rnd() * (max - min + 1))
  const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(rnd() * 16)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
  const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join('')

  // ---- Locations: Região → Distrito → Município/localidade
  const locations: MockLocation[] = []
  let lid = 1
  const addLoc = (name: string, type: MockLocation['type'], parentId: number | null, code: string) => {
    const l = { legacyId: lid++, uuid: uuid(), code, name, type, parentId }
    locations.push(l)
    return l
  }
  const st = addLoc('Ilha de São Tomé', 'R', null, 'ST')
  const pr = addLoc('Região Autónoma do Príncipe', 'R', null, 'PR')
  const districtDefs: [string, string, number, string[]][] = [
    ['Água Grande', 'AG', st.legacyId, ['Cidade de São Tomé', 'Pantufo', 'Riboque']],
    ['Mé-Zóchi', 'MZ', st.legacyId, ['Trindade', 'Bombom', 'Batepá']],
    ['Cantagalo', 'CG', st.legacyId, ['Santana', 'Água Izé']],
    ['Caué', 'CU', st.legacyId, ['São João dos Angolares', 'Porto Alegre']],
    ['Lembá', 'LE', st.legacyId, ['Neves', 'Santa Catarina']],
    ['Lobata', 'LO', st.legacyId, ['Guadalupe', 'Conde']],
    ['Pagué', 'PG', pr.legacyId, ['Santo António', 'Sundy']],
  ]
  const districts = districtDefs.map(([name, code, parent, subs]) => {
    const d = addLoc(name, 'D', parent, code)
    const children = subs.map((s, i) => addLoc(s, 'W', d.legacyId, `${code}${i + 1}`))
    return { d, children }
  })

  // ---- People
  const femaleNames = ['Maria', 'Ana', 'Domingas', 'Celestina', 'Lúcia', 'Rosa', 'Teresa', 'Joana', 'Nilza', 'Ilda', 'Graça', 'Elsa', 'Ludmila', 'Alzira', 'Fátima', 'Inês', 'Madalena', 'Vera', 'Sónia', 'Edna']
  const maleNames = ['João', 'José', 'Manuel', 'Rui', 'Carlos', 'Armindo', 'Adilson', 'Edson', 'Fernando', 'Alcino', 'Hélder', 'Osvaldo', 'Agostinho', 'Abel', 'Jaime', 'Nelson', 'Lourenço', 'Samuel', 'Vítor', 'Bruno']
  const lastNames = ['Neto', 'Ramos', 'Afonso', 'Bragança', 'Mendes', 'Carvalho', 'Lima', 'Pires', 'Fernandes', 'Sousa', 'Costa', 'da Graça', 'Vaz', 'Espírito Santo', 'Barros', 'Dias', 'Bandeira', 'Pontes', 'Viegas', 'Quaresma', 'Fonseca', 'Menezes', 'Boa Morte', 'Cassandra']
  const femaleNick = ['Sãozinha', 'Paulinha', 'Tina', 'Mingas', 'Tete', 'Lu', 'Rosinha', 'Joaninha', 'Nini', 'Fafá']
  const maleNick = ['Zé', 'Nando', 'Tó', 'Necas', 'Quim', 'Bebé', 'Didi', 'Nelo', 'Tonecas', 'Caló']
  const pfv = ['Elegível', 'Elegível', 'Elegível', 'Por validar', 'Não elegível'] as const

  const now = new Date('2026-12-01T10:00:00Z')
  const isoDaysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString()
  const dobForAge = (age: number) => {
    const y = now.getUTCFullYear() - age - (rnd() < 0.5 ? 1 : 0)
    return `${y}-${String(int(1, 12)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}`
  }

  const individuals: MockIndividual[] = []
  const groups: MockGroup[] = []
  const memberships: MockMembership[] = []

  const person = (sex: 'F' | 'M', age: number, lastName: string, locationId: number, opts: { adult: boolean }) => {
    const created = isoDaysAgo(int(30, 700))
    const hasId = opts.adult ? rnd() < 0.75 : rnd() < 0.2
    const nick = rnd() < 0.55 ? pick(sex === 'F' ? femaleNick : maleNick) : null
    const estimated = rnd() < 0.08
    const ind: MockIndividual = {
      uuid: uuid(),
      firstName: sex === 'F' ? `${pick(femaleNames)}${rnd() < 0.3 ? ' ' + pick(femaleNames) : ''}` : `${pick(maleNames)}${rnd() < 0.3 ? ' ' + pick(maleNames) : ''}`,
      lastName,
      dob: estimated ? `${now.getUTCFullYear() - age}-01-01` : dobForAge(age),
      nib: opts.adult && rnd() < 0.5 ? `0001${digits(17)}` : null,
      jsonExt: {
        sexo: sex,
        vulgo: nick,
        num_doc_id: hasId ? String(int(100000, 299999)) : null,
        contacto_telefonico: opts.adult && rnd() < 0.6 ? `+239 9${digits(6)}` : null,
        csu2026: { dob_estimada: estimated, parentesco_por_validar: false },
      },
      locationId,
      isDeleted: false,
      version: 1,
      dateCreated: created,
      dateUpdated: created,
      userCreated: 'admin',
      userUpdated: 'admin',
    }
    individuals.push(ind)
    return ind
  }

  const codeChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const usedCodes = new Set<string>()
  for (let g = 0; g < 64; g++) {
    const { d, children } = districts[g < 22 ? 0 : int(0, districts.length - 1)]
    const sub = rnd() < 0.7 ? pick(children) : null
    const locationId = (sub ?? d).legacyId
    const lastName = pick(lastNames)
    const headSex = rnd() < 0.7 ? 'F' : 'M'
    const head = person(headSex, int(19, 72), lastName, locationId, { adult: true })
    let code: string
    do code = d.code + Array.from({ length: 4 }, () => pick(codeChars.split(''))).join('')
    while (usedCodes.has(code))
    usedCodes.add(code)
    const created = head.dateCreated
    const group: MockGroup = {
      uuid: uuid(), code, locationId, isDeleted: false, dateCreated: created, dateUpdated: created,
      jsonExt: { PMT: Math.round((5.6 + rnd() * 2) * 1e6) / 1e6, estado_pfv: pick(pfv) },
    }
    groups.push(group)
    const member = (ind: MockIndividual, role: string, recipientType: MockMembership['recipientType']) => {
      const toValidate = role !== 'HEAD' && rnd() < 0.12
      memberships.push({ uuid: uuid(), groupId: group.uuid, individualId: ind.uuid, role, recipientType, jsonExt: { parentesco_por_validar: toValidate }, isDeleted: false })
    }
    member(head, 'HEAD', 'PRIMARY')
    const headAge = now.getUTCFullYear() - Number(head.dob.slice(0, 4))
    if (rnd() < 0.55 && headAge > 20) {
      const sp = person(headSex === 'F' ? 'M' : 'F', Math.max(18, headAge + int(-6, 8)), pick(lastNames), locationId, { adult: true })
      member(sp, 'SPOUSE', 'SECONDARY')
    }
    const kids = headAge < 55 ? int(0, 5) : int(0, 2)
    for (let k = 0; k < kids; k++) {
      const sex = rnd() < 0.5 ? 'F' : 'M'
      const age = Math.max(0, Math.min(headAge - 16, int(0, 22)))
      const kid = person(sex, age, lastName, locationId, { adult: age >= 18 })
      member(kid, sex === 'F' ? 'DAUGHTER' : 'SON', null)
    }
    if (rnd() < 0.15) {
      const sex = rnd() < 0.5 ? 'F' : 'M'
      const rel = person(sex, int(60, 85), lastName, locationId, { adult: true })
      member(rel, sex === 'F' ? 'GRANDMOTHER' : 'GRANDFATHER', null)
    }
  }
  // A few individuals not attached to any household yet.
  for (let i = 0; i < 6; i++) person(rnd() < 0.5 ? 'F' : 'M', int(18, 60), pick(lastNames), districts[int(0, 6)].d.legacyId, { adult: true })

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1))
    const count = [1, 1, 11, 7, 7, 10][i]
    return { month: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`, count, amount: count * 6000 * int(180, 260) }
  })

  // ---- Benefit plans (codes and limits as on the dev server) and their beneficiaries
  const plan = (code: string, name: string, type: MockBenefitPlan['type'], from: string, to: string | null, max: number | null, description: string | null = null): MockBenefitPlan => ({
    uuid: uuid(), code, name, type, dateValidFrom: `${from}T00:00:00`, dateValidTo: to && `${to}T00:00:00`, maxBeneficiaries: max,
    ceilingPerBeneficiary: null, institution: code.startsWith('PFV') ? 'Direção de Proteção Social' : null, description,
    isDeleted: false, version: 1, dateCreated: `${from}T09:00:00`, dateUpdated: `${from}T09:00:00`, userUpdated: 'admin',
  })
  const benefitPlans: MockBenefitPlan[] = [
    plan('EXP_2026', 'Expansão PFV 6000', 'GROUP', '2026-10-16', '2028-10-16', 6000),
    plan('PAGO', 'Família S', 'INDIVIDUAL', '2026-08-29', '2032-08-29', 10000),
    plan('PFV', 'Programa Família 5.000', 'GROUP', '2024-03-01', '2027-06-30', 5000, 'Transferência monetária para famílias vulneráveis.'),
    plan('PFV_AGO', 'Famílias vulneráveis agosto 2026', 'INDIVIDUAL', '2026-08-01', '2028-06-30', 6000),
    plan('PFV_OUT', 'PFV Outubro', 'GROUP', '2026-10-16', '2026-12-31', 6000),
    plan('Teste', 'Teste', 'GROUP', '2026-10-16', '2027-10-16', 6000),
    plan('PFV_2023', 'PFV piloto 2023', 'GROUP', '2023-01-01', '2023-12-31', 1500),
    plan('BOLSA_27', 'Bolsa escolar 2027', 'INDIVIDUAL', '2027-01-15', '2027-12-31', 3000),
  ]
  const beneficiaries: MockBeneficiary[] = []
  const statusPick = (): BeneficiaryStatus => { const r = rnd(); return r < 0.7 ? 'ACTIVE' : r < 0.85 ? 'POTENTIAL' : r < 0.93 ? 'SUSPENDED' : 'GRADUATED' }
  const enrol = (p: MockBenefitPlan, subjectIds: string[]) => {
    for (const subjectId of subjectIds) beneficiaries.push({ uuid: uuid(), planId: p.uuid, subjectId, status: statusPick(), dateValidFrom: p.dateValidFrom, isDeleted: false })
  }
  const byCode = (c: string) => benefitPlans.find((p) => p.code === c)!
  enrol(byCode('PFV'), groups.slice(0, 40).map((g) => g.uuid))
  enrol(byCode('EXP_2026'), groups.slice(30, 64).map((g) => g.uuid))
  enrol(byCode('PFV_OUT'), groups.slice(0, 12).map((g) => g.uuid))
  enrol(byCode('PFV_2023'), groups.slice(0, 20).map((g) => g.uuid))
  const adults = individuals.filter((i) => now.getUTCFullYear() - Number(i.dob.slice(0, 4)) >= 18)
  enrol(byCode('PAGO'), adults.slice(0, 45).map((i) => i.uuid))
  enrol(byCode('PFV_AGO'), adults.slice(20, 50).map((i) => i.uuid))

  const locById = new Map(locations.map((l) => [l.legacyId, l]))
  const districtOf = (id: number | null): string | null => {
    let l = id != null ? locById.get(id) : undefined
    while (l && l.type !== 'D') l = l.parentId != null ? locById.get(l.parentId) : undefined
    return l?.name ?? null
  }

  // ---- Payment cycles, payrolls and approval tasks
  const monthNames = ['julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
  const paymentCycles: MockPaymentCycle[] = monthNames.map((_, i) => {
    const mm = String(7 + i).padStart(2, '0')
    const last = new Date(Date.UTC(2026, 7 + i, 0)).getUTCDate()
    return { uuid: uuid(), code: `2026-${mm}`, startDate: `2026-${mm}-01`, endDate: `2026-${mm}-${last}`, status: i < 4 ? 'ACTIVE' : i === 4 ? 'ACTIVE' : 'PENDING', dateCreated: `2026-${mm}-01T08:00:00` }
  })
  const payrolls: MockPayroll[] = []
  const benefits: MockBenefit[] = []
  const tasks: MockTask[] = []
  const headOfGroup = (gid: string) => memberships.find((m) => m.groupId === gid && m.role === 'HEAD')?.individualId
  const payrollDefs: [string, number, PayrollStatus, string][] = [
    ['PFV', 1, 'RECONCILED', 'Transferência bancária'],
    ['PFV', 2, 'RECONCILED', 'Transferência bancária'],
    ['PFV', 3, 'APPROVE_FOR_PAYMENT', 'Transferência bancária'],
    ['PAGO', 3, 'APPROVE_FOR_PAYMENT', 'Transferência bancária'],
    ['PFV', 4, 'PENDING_APPROVAL', 'Transferência bancária'],
    ['EXP_2026', 4, 'PENDING_APPROVAL', 'Transferência bancária'],
    ['PFV_OUT', 4, 'PENDING_APPROVAL', 'Numerário'],
    ['PAGO', 4, 'PENDING_APPROVAL', 'Transferência bancária'],
    ['PFV_AGO', 4, 'PENDING_APPROVAL', 'Numerário'],
    ['PFV_AGO', 2, 'REJECTED', 'Numerário'],
  ]
  payrollDefs.forEach(([code, ci, status, rawMethod], n) => {
    const method = rawMethod === 'Transferência bancária' ? 'StrategyBistpPayment' : rawMethod
    const p = byCode(code)
    const c = paymentCycles[ci]
    const created = `${c.startDate}T10:${String(10 + n).padStart(2, '0')}:00`
    const pr: MockPayroll = {
      uuid: uuid(), name: `${p.name} — ${monthNames[ci]} 2026`, planId: p.uuid, cycleId: c.uuid, status, paymentMethod: method,
      paymentPoint: method === 'Numerário' ? 'Balcão de Água Grande' : 'BISTP', paymentDate: status === 'RECONCILED' || method === 'StrategyBistpPayment' ? c.endDate : null,
      dateCreated: created, userCreated: 'admin', isDeleted: false,
    }
    payrolls.push(pr)
    const subjects = beneficiaries.filter((b) => b.planId === p.uuid && b.status === 'ACTIVE')
    subjects.forEach((b, k) => {
      const individualId = p.type === 'GROUP' ? headOfGroup(b.subjectId) : b.subjectId
      if (!individualId) return
      const ind = individuals.find((i) => i.uuid === individualId)!
      const noNib = !ind.nib && method !== 'Numerário'
      benefits.push({
        uuid: uuid(), payrollId: pr.uuid, individualId, code: `BC-${String(n + 1).padStart(2, '0')}${String(k + 1).padStart(4, '0')}`,
        amount: p.type === 'GROUP' ? '1500.00' : '800.00',
        status: status === 'RECONCILED' ? (noNib ? 'REJECTED' : 'RECONCILED') : status === 'APPROVE_FOR_PAYMENT' ? (method === 'StrategyBistpPayment' ? 'ACCEPTED' : 'APPROVE_FOR_PAYMENT') : status === 'REJECTED' ? 'REJECTED' : noNib ? 'DUPLICATE' : 'ACCEPTED',
        receipt: status === 'RECONCILED' && !noNib ? `RC${digits(8)}` : null, paymentDate: status === 'RECONCILED' && !noNib ? c.endDate : null,
      })
    })
    if (status === 'PENDING_APPROVAL') {
      tasks.push({ uuid: uuid(), source: 'payroll', entityId: pr.uuid, entityString: pr.name, status: 'RECEIVED', businessEvent: 'payroll_approval', businessStatus: {}, businessData: { name: pr.name }, dateCreated: created, userCreated: 'admin' })
    }
  })

  // ---- Transfers (bills to the paying bank) and invoices
  const invoices: MockInvoice[] = []
  payrolls.filter((pr) => pr.status === 'APPROVE_FOR_PAYMENT' || pr.status === 'RECONCILED').forEach((pr, n) => {
    const total = benefits.filter((b) => b.payrollId === pr.uuid && b.status !== 'REJECTED').reduce((acc, b) => acc + Number(b.amount), 0)
    const day = pr.dateCreated.slice(0, 10)
    invoices.push({
      kind: 'bill', uuid: uuid(), code: `TRF-2026-${String(n + 1).padStart(4, '0')}`, date: day, dateDue: day.slice(0, 8) + '28',
      datePayed: pr.status === 'RECONCILED' ? pr.paymentDate : null, amountTotal: total.toFixed(2), status: pr.status === 'RECONCILED' ? 2 : 1,
      subjectTypeName: 'payroll', subject: { id: pr.uuid, name: pr.name }, thirdpartyTypeName: 'paymentpoint', thirdparty: { name: pr.paymentPoint ?? 'BISTP' },
      paymentReference: pr.status === 'RECONCILED' ? `BISTP-${digits(6)}` : null,
    })
  })
  ;[['Serviço de pagamento BISTP — outubro', 2, '45000.00'], ['Serviço de pagamento BISTP — novembro', 1, '47250.00'], ['Impressão de cartões', 0, '12800.00']].forEach(([label, status, amount], n) => {
    invoices.push({
      kind: 'invoice', uuid: uuid(), code: `FAT-2026-${String(n + 1).padStart(4, '0')}`, date: `2026-${String(10 + n).padStart(2, '0')}-05`, dateDue: `2026-${String(10 + n).padStart(2, '0')}-30`,
      datePayed: status === 2 ? '2026-10-29' : null, amountTotal: String(amount), status: Number(status), subjectTypeName: 'service', subject: { name: label },
      thirdpartyTypeName: 'supplier', thirdparty: { name: n < 2 ? 'BISTP' : 'Gráfica Nacional' }, paymentReference: null,
    })
  })

  // ---- PEP+ (family sessions) and school attendance
  const modulosPep = [['MO01', 'Props 101 · Cuidar com afeto'], ['MO02', 'Props 201 · Rotinas e disciplina positiva'], ['MO03', 'Props 301 · Escola e futuro'], ['MO04', 'Props 401 · Saúde e higiene']]
    .map(([codigo, nome], i) => ({ uuid: uuid(), codigo, nome, ordem: i + 1 }))
  const districtLocs = locations.filter((l) => l.type === 'D')
  const gruposFamiliares = Array.from({ length: 8 }, (_, i) => {
    const d = districtLocs[i % districtLocs.length]
    const loc = locations.find((l) => l.parentId === d.legacyId) ?? d
    return { uuid: uuid(), codigo: `${d.code}-G${String.fromCharCode(65 + Math.floor(i / districtLocs.length))}`, nome: `Grupo ${String.fromCharCode(65 + i)} · ${loc.name}`, distritoId: d.legacyId, localidadeId: loc.legacyId, numeroFamilias: int(8, 14), ativo: i !== 7 }
  })
  const monthCode = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
  const sessoesPep = Array.from({ length: 14 }, (_, i) => {
    const g = gruposFamiliares[i % gruposFamiliares.length]
    const m = modulosPep[i % modulosPep.length]
    const d = districtLocs.find((x) => x.legacyId === g.distritoId)!
    const date = new Date(now.getTime() + (i - 9) * 4 * 86400000)
    const iso = date.toISOString().slice(0, 10)
    const past = i < 9
    const executed = past && i % 3 !== 1
    return {
      uuid: uuid(), codigoSessao: `${d.code}-${m.codigo}-${monthCode[date.getUTCMonth()]}-${date.getUTCFullYear()}${i > 3 ? `-${i}` : ''}`,
      dataPlanejamento: isoDaysAgo(40 - i).slice(0, 10), dataSessao: iso, horaSessao: i % 2 ? '14:30:00' : '09:00:00', diaSemana: ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'][date.getUTCDay()],
      zona: String.fromCharCode(65 + (i % 3)), numeroFamilias: g.numeroFamilias, tempoDeslocamento: 30, temSupervisao: i % 2 === 0, status: executed ? 'EXEC' : i === 12 ? 'CANC' : 'PLAN',
      feedbackDocumentacao: 'Materiais preparados.', observacoes: null, mesModuloAnterior: monthCode[(date.getUTCMonth() + 11) % 12],
      distritoId: d.legacyId, moduloId: m.uuid, grupoId: g.uuid, formadores: ['admin'], hasPresencas: past && i % 3 !== 2, hasSupervisao: executed && i % 4 === 0,
    }
  })
  const presencas = sessoesPep.filter((x) => x.hasPresencas).flatMap((x) =>
    Array.from({ length: x.numeroFamilias }, (_, k) => {
      const head = individuals[(k * 5 + x.numeroFamilias) % individuals.length]
      const r = rnd()
      const estado = r < 0.78 ? 'PRES' : r < 0.9 ? 'FALT' : r < 0.97 ? 'ENCA' : 'MIGR'
      return { uuid: uuid(), sessaoId: x.uuid, familiaId: head.uuid, nomeFamilia: `Família ${head.lastName}`, estado, codigoEncaminhamento: estado === 'ENCA' ? `ENC-${digits(4)}` : null }
    }))
  const encaminhamentos = presencas.filter((pr) => pr.estado === 'ENCA').map((pr, n) => ({
    uuid: uuid(), sessaoId: pr.sessaoId, familiaId: pr.familiaId, nomeFamilia: pr.nomeFamilia, codigoEncaminhamento: pr.codigoEncaminhamento!,
    descricao: ['Acompanhamento psicossocial', 'Registo de nascimento em falta', 'Consulta de saúde infantil'][n % 3], tipo: ['Saúde', 'Registo civil', 'Apoio psicossocial'][n % 3],
    status: (['PEND', 'PROC', 'CONC'] as const)[n % 3], tecnico: 'admin', dataEncaminhamento: sessoesPep.find((x) => x.uuid === pr.sessaoId)!.dataSessao, dataConclusao: n % 3 === 2 ? isoDaysAgo(2).slice(0, 10) : null,
  }))
  const relatoriosDistritais = districtLocs.slice(0, 4).map((d, i) => ({
    uuid: uuid(), distritoId: d.legacyId, periodo: 'BIM5', ano: 2026, periodoInicio: '2026-09-01', periodoFim: '2026-10-31',
    numeroSessoesConduzidas: 6 + i, numeroSessoesEsperadas: 8, numeroFamiliasPresentes: 60 + i * 7, numeroFamiliasEsperadas: 80, coordenador: 'admin',
  }))
  const roteiros = [{ uuid: uuid(), dataReuniao: '2026-10-28', horario: '10:00:00', principaisDesafios: 'Atrasos no registo de presenças em Lembá.', dataProximaReuniao: '2026-12-16', coordenador: 'admin' }]
  const relatoriosSupervisao = districtLocs.slice(0, 3).map((d, i) => ({ uuid: uuid(), distritoId: d.legacyId, periodo: 'SET_OUT', ano: 2026, numeroSessoes: 4 + i, numeroTecnicosFormadores: 2, observacoes: null as string | null }))
  const escolas = districtLocs.slice(0, 5).map((d, i) => ({ uuid: uuid(), nome: `Escola Básica de ${d.name}`, codigo: `EB${String(i + 1).padStart(3, '0')}`, distritoId: d.legacyId }))
  const disciplinas = ([['Português', 'BASICA', 6], ['Matemática', 'BASICA', 6], ['Ciências Naturais', 'BASICA', 8], ['Inglês', 'AVANCADA', 8], ['Física', 'AVANCADA', 10]] as const)
    .map(([nome, nivel, q]) => ({ uuid: uuid(), nome, nivel: nivel as 'BASICA' | 'AVANCADA', quantidadeFaltasAceitaveis: q }))
  const classes = Array.from({ length: 12 }, (_, i) => ({
    uuid: uuid(), codigo: `C${i + 1}`, nome: `${i + 1}.ª classe`, ordem: i + 1, nivel: (i < 4 ? 'EP1' : i < 6 ? 'EP2' : i < 9 ? 'ESG1' : 'ESG2') as string,
    disciplinas: disciplinas.filter((d) => i >= 6 || d.nivel === 'BASICA').map((d) => d.uuid),
  }))
  const children = individuals.filter((i) => { const a = now.getUTCFullYear() - Number(i.dob.slice(0, 4)); return a >= 6 && a <= 17 })
  const modulosEducacionais = children.slice(0, 40).map((c, k) => {
    const e = escolas[k % escolas.length]
    const r = rnd()
    return {
      uuid: uuid(), individualId: c.uuid, nome: `${c.firstName} ${c.lastName}`, idade: now.getUTCFullYear() - Number(c.dob.slice(0, 4)), sexo: (c.jsonExt as Record<string, unknown>).sexo as string,
      anoRegisto: 2026, nomeEncarregado: null as string | null, faixaDeFaltas: r < 0.6 ? 'LOW' : r < 0.85 ? 'MEDIUM' : 'HIGH', aproveitamento: `A_${int(4, 9)}`,
      dadosEscolaresCorrectos: rnd() > 0.15, escolaId: e.uuid, distritoId: e.distritoId, classe: `${int(1, 9)}.ª classe`,
      alunoId: '' as string, observacoes: null as string | null, faltas: [] as { disciplinaId: string; trimestre: number; numeroDeFaltas: number }[], isDeleted: false,
    }
  })
  const escolaridadeFor = (cl: string) => { const n = Number(cl.split('.')[0]); return n <= 4 ? 'EP1' : n <= 6 ? 'EP2' : n <= 9 ? 'ESG1' : 'ESG2' }
  const alunos = modulosEducacionais.map((m, k) => {
    const c = individuals.find((i) => i.uuid === m.individualId)!
    const a = {
      uuid: uuid(), individualId: c.uuid, idMembroCrianca: `M${digits(6)}`, idDaCrianca: `CR-${String(k + 1).padStart(5, '0')}`, nomeEncarregado: null as string | null,
      sexo: (m.sexo === 'F' ? 'F' : 'M') as 'M' | 'F' | 'I', distritoId: m.distritoId, localidade: null as string | null, pontoReferencia: null as string | null, meioResidencia: k % 3 ? 'Urbano' : 'Rural',
      escolaId: m.escolaId, escolaridadeActual: escolaridadeFor(m.classe), classeId: classes.find((x) => x.nome === m.classe)?.uuid ?? null, classeQueFrequentaId: classes.find((x) => x.nome === m.classe)?.uuid ?? null,
      dadosEscolaresCorrectos: m.dadosEscolaresCorrectos, anoLectivo: '2026/2027', ativo: true, isDeleted: false,
      firstName: null as string | null, lastName: null as string | null, dob: null as string | null,
    }
    m.alunoId = a.uuid
    return a
  })

  // ---- Grievances (MRR)
  const lookup = (rows: [string, string][]): MockLookup[] => rows.map(([codigo, nome], i) => ({ uuid: uuid(), codigo, nome, ordem: i + 1 }))
  const ticketPriorities = lookup([['ALTA', 'Alta'], ['MEDIA', 'Média'], ['BAIXA', 'Baixa']])
  // Roteiro: subcategories first (seed tickets use indexes 0-3), then the main categories; "Outros" has no subcategories.
  const ticketCategories = lookup([['PAG_ATR', 'Pagamento em atraso'], ['SOC_EXC', 'Exclusão indevida'], ['SOC_DAD', 'Dados pessoais incorretos'], ['DES_PEP', 'Atividades PEP+'], ['OUTROS', 'Outros'], ['PAG_VAL', 'Valor incorreto'], ['PAG', 'Problemas de Pagamento'], ['SOC', 'Social'], ['DES', 'Desempenho do Projeto']])
  const catParent: Record<string, string> = { PAG_ATR: 'PAG', PAG_VAL: 'PAG', SOC_EXC: 'SOC', SOC_DAD: 'SOC', DES_PEP: 'DES' }
  ticketCategories.forEach((c) => { c.parentId = catParent[c.codigo] ? ticketCategories.find((p) => p.codigo === catParent[c.codigo])!.uuid : null })
  const ticketChannels = lookup([['PRES', 'Presencial'], ['TEL', 'Telefone'], ['LV', 'Linha verde'], ['AGC', 'Agente comunitário']])
  const ticketDefs: [string, number, number, number, TicketStatus, number][] = [
    ['Pagamento de novembro não recebido', 0, 0, 0, 'RECEIVED', 2],
    ['Valor recebido inferior ao previsto', 0, 0, 1, 'IN_PROGRESS', 5],
    ['Agregado não incluído no programa', 1, 1, 0, 'IN_PROGRESS', 8],
    ['Erro no nome do beneficiário', 1, 2, 2, 'RECEIVED', 1],
    ['Pedido de informação sobre sessões', 2, 3, 0, 'OPEN', 3],
    ['Mudança de ponto de pagamento', 2, 0, 1, 'IN_PROGRESS', 12],
    ['NIB devolvido pelo banco', 0, 0, 3, 'RESOLVED', 20],
    ['Data de nascimento errada', 2, 2, 0, 'RESOLVED', 26],
    ['Membro falecido ainda no agregado', 1, 2, 3, 'CLOSED', 40],
    ['Pedido de inclusão fora do prazo', 2, 1, 1, 'REJECTED', 33],
  ]
  const tickets: MockTicket[] = []
  const comments: MockComment[] = []
  ticketDefs.forEach(([title, pr, cat, ch, status, days], n) => {
    const reporter = individuals[(n * 7) % individuals.length]
    const created = isoDaysAgo(days)
    const t: MockTicket = {
      uuid: uuid(), code: `GRS${String(41 + n).padStart(8, '0')}`, title,
      description: `${title}. Registado no balcão de ${districtOf(reporter.locationId) ?? 'Água Grande'} a pedido do reclamante.`,
      status, resolution: null, resolutionAgreements: status === 'RESOLVED' || status === 'CLOSED' ? 'Situação corrigida e reclamante informado.' : null,
      priorityId: ticketPriorities[pr].uuid, categoryId: ticketCategories[cat].uuid, channelId: ticketChannels[ch].uuid,
      reporterId: reporter.uuid, reporterName: `${reporter.firstName} ${reporter.lastName}`, reporterPhone: null, isAnonymous: false, involvesChildren: false,
      dateOfIncident: created.slice(0, 10), dueDate: new Date(new Date(created).getTime() + 15 * 86400000).toISOString().slice(0, 10),
      attendingStaff: status === 'RECEIVED' ? null : 'admin', dateCreated: created, dateUpdated: created, userCreated: 'admin', isDeleted: false, version: 1,
    }
    tickets.push(t)
    if (status !== 'RECEIVED') comments.push({ uuid: uuid(), ticketId: t.uuid, comment: 'Confirmado com o banco que a transferência foi devolvida. A pedir dados corretos ao reclamante.', isResolution: false, dateCreated: isoDaysAgo(Math.max(0, days - 1)), user: 'admin' })
  })

  // Shape the jsonExt like the CSU 2026 import does (payroll/csu2026.py): display keys on the
  // individual, PMT and PFV status on the household head, kinship flag on the member.
  const byUuid = new Map(individuals.map((i) => [i.uuid, i]))
  for (const i of individuals) {
    const csu = i.jsonExt.csu2026 as Record<string, unknown>
    delete csu.parentesco_por_validar
    csu.respostas = csu.dob_estimada ? { idade: now.getUTCFullYear() - Number(i.dob.slice(0, 4)) } : {}
    i.jsonExt = { nome: `${i.firstName} ${i.lastName}`, ...i.jsonExt, nib: i.nib, distrito: districtOf(i.locationId) }
  }
  for (const m of memberships) {
    const ind = byUuid.get(m.individualId)
    if (!ind) continue
    if (m.jsonExt.parentesco_por_validar) ind.jsonExt.parentesco_por_validar = true
    delete m.jsonExt.parentesco_por_validar
    if (m.role === 'HEAD') {
      const g = groups.find((x) => x.uuid === m.groupId)
      if (g) {
        ind.jsonExt.PMT = g.jsonExt.PMT
        ind.jsonExt.estado_pfv = g.jsonExt.estado_pfv
        g.jsonExt = {}
      }
    }
  }

  return { locations, individuals, groups, memberships, months, benefitPlans, beneficiaries, ticketPriorities, ticketCategories, ticketChannels, tickets, comments, paymentCycles, payrolls, benefits, tasks, invoices, modulosPep, gruposFamiliares, sessoesPep, presencas, encaminhamentos, relatoriosDistritais, roteiros, relatoriosSupervisao, escolas, modulosEducacionais, alunos, classes, disciplinas, roles: createRoles(), adminUsers: createAdminUsers(districts.map((x) => x.d.legacyId)), uploads: [] as MockUpload[], reconUploads: [] as MockRecon[] }
}
