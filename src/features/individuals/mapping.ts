/**
 * Mapping between the form and the backend `Individual`.
 *
 * Reading prefers the dedicated resolvers (`sexo`, `vulgo`, `numDocId`, …) that
 * the KÉ NON backend exposes. Writing goes through `jsonExt`. Keys confirmed
 * with the backend (and payroll/csu2026.py): `nome`, `vulgo`, `sexo` (M/F),
 * `num_doc_id`, `contacto_telefonico`, `nib`, `distrito` (legacy CSU text),
 * `csu2026.dob_estimada`, `csu2026.respostas.idade` (declared age when the
 * date of birth is estimated) and `parentesco_por_validar` (top level).
 */
import { parseJsonExt } from '../../ui/format'

export const JSON_KEYS = {
  sex: 'sexo',
  fullName: 'nome',
  nickname: 'vulgo',
  idNumber: 'num_doc_id',
  phone: 'contacto_telefonico',
  nib: 'nib',
  legacyDistrict: 'distrito',
  csu: 'csu2026',
  estimatedDob: 'dob_estimada',
  answers: 'respostas',
  declaredAge: 'idade',
  kinshipToValidate: 'parentesco_por_validar',
} as const

export type Sex = 'F' | 'M'

export interface IndividualForm {
  firstName: string
  lastName: string
  nickname: string
  sex: Sex | ''
  dob: string // YYYY-MM-DD
  dobEstimated: boolean
  idNumber: string
  nib: string
  phone: string
  districtId: string // location GraphQL id
  subLocationId: string // optional lower level (municipality/village)
}

export const emptyForm: IndividualForm = {
  firstName: '', lastName: '', nickname: '', sex: '', dob: '', dobEstimated: false,
  idNumber: '', nib: '', phone: '', districtId: '', subLocationId: '',
}

export interface IndividualLike {
  firstName: string
  lastName: string
  dob: string
  nib?: string | null
  jsonExt?: string | null
  sexo?: string | null
  vulgo?: string | null
  numDocId?: string | null
  contactoTelefonico?: string | null
}

export function readIndividual(i: IndividualLike) {
  const ext = parseJsonExt(i.jsonExt)
  const csu = (ext[JSON_KEYS.csu] ?? {}) as Record<string, unknown>
  const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  const sexRaw = s(i.sexo) ?? s(ext[JSON_KEYS.sex]) ?? s(ext.sex)
  const answers = (csu[JSON_KEYS.answers] ?? {}) as Record<string, unknown>
  const dobEstimated = csu[JSON_KEYS.estimatedDob] === true
  const rawAge = answers[JSON_KEYS.declaredAge]
  const age = rawAge == null || rawAge === '' ? NaN : Number(rawAge)
  return {
    fullName: s(ext[JSON_KEYS.fullName]) ?? `${i.firstName} ${i.lastName}`.trim(),
    nickname: s(i.vulgo) ?? s(ext[JSON_KEYS.nickname]),
    sex: normaliseSex(sexRaw),
    idNumber: s(i.numDocId) ?? s(ext[JSON_KEYS.idNumber]),
    nib: s(i.nib) ?? s(ext[JSON_KEYS.nib]),
    phone: s(i.contactoTelefonico) ?? s(ext[JSON_KEYS.phone]),
    /** Legacy CSU district text, shown only when the record has no location. */
    legacyDistrict: s(ext[JSON_KEYS.legacyDistrict]),
    dobEstimated,
    declaredAge: dobEstimated && Number.isFinite(age) ? age : null,
    kinshipToValidate: !!(ext[JSON_KEYS.kinshipToValidate] ?? csu[JSON_KEYS.kinshipToValidate]),
    ext,
  }
}

export function normaliseSex(v: string | null | undefined): Sex | null {
  if (!v) return null
  const x = v.trim().toUpperCase()
  if (x === 'F' || x.startsWith('FEM')) return 'F'
  if (x === 'M' || x.startsWith('MAS') || x.startsWith('MAL')) return 'M'
  return null
}

/**
 * Builds jsonExt for create/update, keeping unknown keys already stored on the record.
 * `declaredAge` is the age typed when the date of birth is unknown; without it the
 * age is derived from the (estimated) date of birth.
 */
export function buildJsonExt(form: IndividualForm, previous: Record<string, unknown> = {}, declaredAge?: number | null, today = new Date()): string {
  const csu = { ...((previous[JSON_KEYS.csu] ?? {}) as Record<string, unknown>) }
  const answers = { ...((csu[JSON_KEYS.answers] ?? {}) as Record<string, unknown>) }
  csu[JSON_KEYS.estimatedDob] = form.dobEstimated
  if (form.dobEstimated && (declaredAge != null || form.dob)) answers[JSON_KEYS.declaredAge] = declaredAge ?? ageOn(form.dob, today)
  else delete answers[JSON_KEYS.declaredAge]
  csu[JSON_KEYS.answers] = answers
  const nib = form.nib.replace(/\s/g, '')
  const ext: Record<string, unknown> = {
    ...previous,
    [JSON_KEYS.fullName]: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
    [JSON_KEYS.sex]: form.sex || null,
    [JSON_KEYS.nickname]: form.nickname.trim() || null,
    [JSON_KEYS.idNumber]: form.idNumber.trim() || null,
    [JSON_KEYS.phone]: form.phone.trim() || null,
    [JSON_KEYS.nib]: nib || null,
    [JSON_KEYS.csu]: csu,
  }
  return JSON.stringify(ext)
}

function ageOn(dob: string, today: Date): number {
  const d = new Date(dob + 'T00:00:00')
  let age = today.getFullYear() - d.getFullYear()
  const m = today.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--
  return Math.max(0, age)
}

export type FormErrors = Partial<Record<keyof IndividualForm, string>>

/** Returns i18n keys of validation errors. Required: names, dob, sex, district (tech doc §4). */
export function validate(form: IndividualForm, today = new Date()): FormErrors {
  const e: FormErrors = {}
  if (!form.firstName.trim()) e.firstName = 'validation.required'
  if (!form.lastName.trim()) e.lastName = 'validation.required'
  if (!form.sex) e.sex = 'validation.required'
  if (!form.dob) e.dob = 'validation.required'
  else {
    const d = new Date(form.dob + 'T00:00:00')
    if (Number.isNaN(d.getTime())) e.dob = 'validation.date'
    else if (d > today) e.dob = 'validation.dobFuture'
    else if (today.getFullYear() - d.getFullYear() > 120) e.dob = 'validation.dobTooOld'
  }
  if (!form.districtId) e.districtId = 'validation.required'
  if (form.nib && !/^\d{21}$/.test(form.nib.replace(/\s/g, ''))) e.nib = 'validation.nib'
  if (form.phone && !/^\+?[\d\s]{7,15}$/.test(form.phone)) e.phone = 'validation.phone'
  return e
}
