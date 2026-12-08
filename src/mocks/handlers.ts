import { buildSchema, graphql as execute, type GraphQLSchema } from 'graphql'
import { delay, http, HttpResponse } from 'msw'
import sdl from '../../schema/kenon.graphql?raw'
import { rootValue } from './resolvers'
import { currentUser, db, loadSession, mockConfig } from './store'
import { INDIVIDUAL_COLUMNS, parseCsv, type MockUpload } from './uploads'

let schema: GraphQLSchema | null = null
// Graphene emits history enum values "__1"/"__2", which graphql-js refuses to
// execute (names starting with "__" are reserved). Rename them for the mock only.
const getSchema = () => (schema ??= buildSchema(sdl.replace(/\b__(\d)\b/g, 'HISTORY_$1'), { assumeValidSDL: true }))

export const handlers = [
  http.post('*/api/graphql', async ({ request }) => {
    loadSession()
    const { query, variables, operationName } = (await request.json()) as { query: string; variables?: Record<string, unknown>; operationName?: string }
    await delay(mockConfig.latencyMs)
    const result = await execute({ schema: getSchema(), source: query, rootValue, variableValues: variables, operationName })
    return HttpResponse.json(result)
  }),

  http.get('*/api/core/users/current_user/', async () => {
    loadSession()
    await delay(mockConfig.latencyMs)
    const u = currentUser()
    if (!u) return HttpResponse.json({ detail: 'Authentication credentials were not provided.' }, { status: 401 })
    return HttpResponse.json({
      id: u.id,
      username: u.username,
      i_user: {
        id: Number(u.id),
        username: u.username,
        first_name: u.otherNames,
        last_name: u.lastName,
        language: u.language,
        email: `${u.username}@example.st`,
        roles: u.roles.map((name) => ({ name })),
        locations: u.districts.map((name) => ({ name, type: 'D' })),
        rights: u.rights,
      },
    })
  }),
  http.post('*/api/individual/import_individuals/', async ({ request }) => importFile(request, 'individual')),
  http.post('*/api/social_protection/import_beneficiaries/', async ({ request }) => importFile(request, 'beneficiary')),
  http.get('*/api/individual/download_template_file/', () => csvResponse('individual_template.csv', INDIVIDUAL_COLUMNS.join(',') + '\n')),
  http.get('*/api/social_protection/download_template_benefit_plan_file/', () => csvResponse('beneficiary_template.csv', INDIVIDUAL_COLUMNS.join(',') + '\n')),
  http.get('*/api/:module/download_invalid_items/', ({ request }) => {
    loadSession()
    const id = new URL(request.url).searchParams.get('upload_id')
    const u = db.uploads.find((x) => x.uuid === id)
    if (!u) return HttpResponse.json({ success: false, error: 'Upload não encontrado.' }, { status: 404 })
    return csvResponse(`erros_${u.sourceName.replace(/\.\w+$/, '')}.csv`, 'linha,erro\n' + u.invalid.map((r) => `${r.row},"${r.error}"`).join('\n') + '\n')
  }),
]

function csvResponse(name: string, body: string) {
  return new HttpResponse(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"` } })
}

const REQUIRED = ['first_name', 'last_name', 'dob']

async function importFile(request: Request, kind: MockUpload['kind']) {
  loadSession()
  await delay(mockConfig.latencyMs)
  const u = currentUser()
  if (!u) return HttpResponse.json({ detail: 'Authentication credentials were not provided.' }, { status: 401 })
  if (!u.rights.includes(kind === 'individual' ? 159002 : 170002)) return HttpResponse.json({ success: false, error: 'Sem permissão para importar.' }, { status: 403 })
  const form = await request.formData()
  const file = form.get('file')
  const workflow = String(form.get('workflow_name') ?? '')
  if (!(file instanceof File)) return HttpResponse.json({ success: false, error: 'Nenhum ficheiro enviado.' }, { status: 400 })
  if (!workflow) return HttpResponse.json({ success: false, error: 'Escolha o fluxo de importação.' }, { status: 400 })
  const planId = kind === 'beneficiary' ? String(form.get('benefit_plan') ?? '') : null
  if (kind === 'beneficiary' && !db.benefitPlans.some((p) => p.uuid === planId)) return HttpResponse.json({ success: false, error: 'Plano não encontrado.' }, { status: 400 })
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!['csv', 'xlsx', 'xls'].includes(ext)) return HttpResponse.json({ success: false, error: 'Formato não suportado. Use CSV ou Excel.' }, { status: 400 })

  const upload: MockUpload = { uuid: crypto.randomUUID(), kind, planId, workflow, sourceName: file.name, sourceType: ext === 'csv' ? 'csv' : 'excel', createdAt: Date.now(), username: u.username, rows: 0, invalid: [], fatal: null }
  if (ext === 'csv') {
    const [header = [], ...rows] = parseCsv(await file.text())
    const cols = header.map((h) => h.toLowerCase())
    const missing = REQUIRED.filter((c) => !cols.includes(c))
    const groupCol = String(form.get('group_aggregation_column') ?? '')
    if (groupCol && !cols.includes(groupCol.toLowerCase())) missing.push(groupCol)
    if (missing.length) upload.fatal = `Faltam colunas obrigatórias: ${missing.join(', ')}.`
    upload.rows = rows.length
    if (!upload.fatal) rows.forEach((r, i) => {
      const v = (c: string) => r[cols.indexOf(c)] ?? ''
      const empty = REQUIRED.filter((c) => !v(c))
      if (empty.length) upload.invalid.push({ row: i + 2, error: `Campos vazios: ${empty.join(', ')}` })
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(v('dob'))) upload.invalid.push({ row: i + 2, error: `Data de nascimento inválida: ${v('dob')} (use AAAA-MM-DD)` })
      else if (kind === 'individual' && !workflow.includes('Validation')) {
        const now = new Date().toISOString()
        db.individuals.unshift({ uuid: crypto.randomUUID(), firstName: v('first_name'), lastName: v('last_name'), dob: v('dob'), nib: null, jsonExt: { sexo: v('sexo') || null, num_doc_id: v('num_doc_id') || null }, locationId: null, isDeleted: false, version: 1, dateCreated: now, dateUpdated: now, userCreated: u.username, userUpdated: u.username })
      }
    })
  } else {
    upload.rows = Math.max(1, Math.round(file.size / 120)) // can't read Excel in the mock: assume all rows are fine
  }
  db.uploads.unshift(upload)
  return HttpResponse.json({ success: true, data: { upload_uuid: upload.uuid } })
}
