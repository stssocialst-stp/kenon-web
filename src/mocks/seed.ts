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
export interface MockLookup { uuid: string; codigo: string; nome: string; ordem: number }
export type TicketStatus = 'RECEIVED' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED' | 'CLOSED'
export interface MockTicket {
  uuid: string; code: string; title: string; description: string; status: TicketStatus; resolution: string | null; resolutionAgreements: string | null
  priorityId: string | null; categoryId: string | null; channelId: string | null
  reporterId: string | null; reporterName: string | null; reporterPhone: string | null; isAnonymous: boolean; involvesChildren: boolean
  dateOfIncident: string | null; dueDate: string | null; attendingStaff: string | null
  dateCreated: string; dateUpdated: string; userCreated: string; isDeleted: boolean; version: number; clientMutationId?: string
}
export interface MockComment { uuid: string; ticketId: string; comment: string; isResolution: boolean; dateCreated: string; user: string }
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

  // ---- Grievances (MRR)
  const lookup = (rows: [string, string][]): MockLookup[] => rows.map(([codigo, nome], i) => ({ uuid: uuid(), codigo, nome, ordem: i + 1 }))
  const ticketPriorities = lookup([['ALTA', 'Alta'], ['MEDIA', 'Média'], ['BAIXA', 'Baixa']])
  const ticketCategories = lookup([['PAG', 'Pagamentos'], ['ELEG', 'Elegibilidade'], ['DADOS', 'Dados pessoais'], ['PEP', 'PEP+'], ['OUTRO', 'Outros']])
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

  return { locations, individuals, groups, memberships, months, benefitPlans, beneficiaries, ticketPriorities, ticketCategories, ticketChannels, tickets, comments }
}
