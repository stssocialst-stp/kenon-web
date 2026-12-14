import { buildSchema, graphql as execute, type GraphQLSchema } from 'graphql'
import { delay, http, HttpResponse } from 'msw'
import sdl from '../../schema/kenon.graphql?raw'
import { rootValue } from './resolvers'
import { currentUser, db, loadSession, mockConfig } from './store'
import { INDIVIDUAL_COLUMNS, parseCsv, RECON_COLUMNS, type MockUpload } from './uploads'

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
  http.get('*/api/payroll/csv_reconciliation/', ({ request }) => {
    loadSession()
    const fileName = new URL(request.url).searchParams.get('payroll_file_name')
    if (fileName) {
      const rec = db.reconUploads.find((r) => r.fileName === fileName)
      if (!rec) return HttpResponse.json({ success: false, error: 'Ficheiro não encontrado.' }, { status: 404 })
      return csvResponse(`resultado_${fileName}`, 'linha,erro\n' + rec.errors.map((e) => `${e.row},"${e.error}"`).join('\n') + '\n')
    }
    if (!currentUser()?.rights.includes(202001)) return HttpResponse.json({ detail: 'Sem permissão.' }, { status: 403 })
    const pr = db.payrolls.find((p) => p.uuid === new URL(request.url).searchParams.get('payroll_id'))
    if (!pr) return HttpResponse.json({ success: false, error: 'Folha não encontrada.' }, { status: 404 })
    const lines = db.benefits.filter((b) => b.payrollId === pr.uuid && b.status !== 'REJECTED').map((b) => {
      const i = db.individuals.find((x) => x.uuid === b.individualId)
      return [b.code, i ? `${i.firstName} ${i.lastName}` : '', i?.nib ?? '', b.amount, b.status, '', b.receipt ?? '', b.paymentDate ?? ''].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')
    })
    const xlsx = new URL(request.url).searchParams.get('format') === 'xlsx'
    const base = `reconciliacao_${pr.name.replace(/[^\w-]+/g, '_')}_${new Date().toISOString().slice(0, 7)}`
    // Mocks have no xlsx writer: same content, xlsx name and type, so the download path is exercised.
    if (xlsx) return new HttpResponse(RECON_COLUMNS.join('\t') + '\n', { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${base}.xlsx"` } })
    return csvResponse(`${base}.csv`, RECON_COLUMNS.join(',') + '\n' + lines.join('\n') + '\n')
  }),
  http.get('*/api/core/fetch_export', ({ request }) => csvResponse(`${new URL(request.url).searchParams.get('export')}.csv`, 'ID,Nome,Apelido\n1,Maria,Quaresma\n')),
  http.get('*/api/social_protection/download_beneficiary_upload_file/', ({ request }) => csvResponse(new URL(request.url).searchParams.get('filename') ?? 'upload.csv', 'first_name,last_name\nMaria,Quaresma\n')),
  http.get('*/api/payroll/beneficiarios/importar/acesso/', () => { loadSession(); return HttpResponse.json({ pode_carregar: !!currentUser()?.rights.includes(208001) }) }),
  http.post('*/api/payroll/beneficiarios/importar/', async ({ request }) => {
    loadSession(); await delay(mockConfig.latencyMs)
    const u = currentUser()
    if (!u?.rights.includes(208001)) return HttpResponse.json({ detail: 'Sem permissão.' }, { status: 403 })
    const f = await request.formData()
    const file = f.get('file')
    if (!(file instanceof File) || !/\.xlsx$/i.test(file.name)) return HttpResponse.json({ detail: 'Envie o ficheiro .xlsx da lista.' }, { status: 400 })
    const dry = f.get('dry_run') === 'true', susp = f.get('suspender_ausentes') === 'true', esp = f.get('suspensos_esperados')
    if (susp && !f.get('benefit_plan_id')) return HttpResponse.json({ detail: 'suspender_ausentes exige benefit_plan_id.' }, { status: 400 })
    if (esp != null && !susp) return HttpResponse.json({ detail: 'suspensos_esperados exige suspender_ausentes.' }, { status: 400 })
    if (esp != null && !/^\d+$/.test(String(esp))) return HttpResponse.json({ detail: 'suspensos_esperados tem de ser inteiro.' }, { status: 400 })
    const id = crypto.randomUUID()
    const log = { id: `log-${id}`, clientMutationId: id, clientMutationLabel: 'Carregamento da lista de pagamento', requestDateTime: new Date().toISOString(), status: 0, error: null as string | null, username: u.username, jsonExt: null as string | null }
    db.logs.unshift(log as never)
    const [S, G] = [7, 2]
    setTimeout(() => {
      if (!dry && susp && Number(esp) !== S + G) { log.status = 1; log.error = `Saídas esperadas ${String(esp)}, encontradas ${S + G}. Nada foi gravado.`; return }
      const out = [`=== ${dry ? 'SIMULAÇÃO (nada gravado)' : 'CARREGAMENTO'} — ${file.name} ===`, 'Linhas lidas               : 5983', 'Agregados na lista         : 5983', 'Correcções aplicadas       : ' + (f.get('correcoes') ? '4' : '0'),
        'CONFLITOS                  : 0', 'ERROS                      : 0', 'SEM NIB VÁLIDO             : 3',
        ...(susp ? [`Suspensos (fora da lista) : ${S}`, `Graduados (fora da lista) : ${G}`] : []),
        ...(dry ? [] : ['', 'Verificação final', '  Agregados activos        : 5983', '  Titulares                : 5983', '  NIB repetidos            : 0'])].join('\n')
      log.status = 2; log.jsonExt = JSON.stringify({ output: out })
    }, 1500)
    return HttpResponse.json({ clientMutationId: id, status: 'pending', dry_run: dry }, { status: 202 })
  }),
  http.post('*/api/payroll/csv_reconciliation/', async ({ request }) => {
    loadSession(); await delay(mockConfig.latencyMs)
    const u = currentUser()
    if (!u?.rights.includes(202002)) return HttpResponse.json({ success: false, error: 'Sem permissão para reconciliar.' }, { status: 403 })
    const form = await request.formData()
    const file = form.get('file')
    const pr = db.payrolls.find((p) => p.uuid === new URL(request.url).searchParams.get('payroll_id'))
    if (!pr) return HttpResponse.json({ success: false, error: 'Folha não encontrada.' }, { status: 400 })
    if (!(file instanceof File) || !/\.csv$/i.test(file.name)) return HttpResponse.json({ success: false, error: 'Envie o CSV de reconciliação.' }, { status: 400 })
    const rec = { uuid: crypto.randomUUID(), payrollId: pr.uuid, fileName: file.name, createdAt: Date.now(), username: u.username, rows: 0, reconciled: 0, errors: [] as { row: number; error: string }[], fatal: null as string | null }
    const [header = [], ...rows] = parseCsv(await file.text())
    const cols = header.map((h) => h.toLowerCase())
    const missing = ['code', 'paid'].filter((c) => !cols.includes(c))
    if (missing.length) rec.fatal = `Faltam colunas: ${missing.join(', ')}.`
    rec.rows = rows.length
    if (!rec.fatal) rows.forEach((r, i) => {
      const v = (c: string) => r[cols.indexOf(c)] ?? ''
      const b = db.benefits.find((x) => x.payrollId === pr.uuid && x.code === v('code'))
      if (!b) return void rec.errors.push({ row: i + 2, error: `Código ${v('code') || '(vazio)'} não pertence a esta folha.` })
      if (!/^(1|yes|sim|true|y|s)$/i.test(v('paid'))) return
      if (b.status === 'RECONCILED') return void rec.errors.push({ row: i + 2, error: `${b.code} já estava reconciliado.` })
      b.status = 'RECONCILED'; b.receipt = v('receipt') || `REC-${b.code}`; b.paymentDate = v('payment_date') || new Date().toISOString().slice(0, 10)
      rec.reconciled++
    })
    db.reconUploads.unshift(rec)
    return HttpResponse.json({ success: true, data: { upload_uuid: rec.uuid } })
  }),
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
