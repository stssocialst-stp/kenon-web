/**
 * Mapping between the form and the backend `Individual`.
 *
 * Reading prefers the dedicated resolvers (`sexo`, `vulgo`, `numDocId`, …) that
 * the KÉ NON backend exposes. Writing goes through `jsonExt`, whose exact keys
 * are ASSUMED here (from the tech doc: `jsonExt.csu2026.*`) and must be
 * confirmed against the backend. Only this file needs changing if they differ.
 */
import { parseJsonExt } from '../../ui/format'

export const JSON_KEYS = {
  sex: 'sexo',
  nickname: 'vulgo',
  idNumber: 'num_doc_id',
  phone: 'contacto_telefonico',
  csu: 'csu2026',
  estimatedDob: 'dob_estimada',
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
  return {
    fullName: `${i.firstName} ${i.lastName}`.trim(),
    nickname: s(i.vulgo) ?? s(ext[JSON_KEYS.nickname]) ?? s(csu.vulgo),
    sex: normaliseSex(sexRaw),
    idNumber: s(i.numDocId) ?? s(ext[JSON_KEYS.idNumber]) ?? s(csu.num_doc_id),
    nib: s(i.nib) ?? s(csu.nib),
    phone: s(i.contactoTelefonico) ?? s(ext[JSON_KEYS.phone]),
    dobEstimated: !!csu[JSON_KEYS.estimatedDob],
    kinshipToValidate: !!csu[JSON_KEYS.kinshipToValidate],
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

/** Builds jsonExt for create/update, keeping unknown keys already stored on the record. */
export function buildJsonExt(form: IndividualForm, previous: Record<string, unknown> = {}): string {
  const csu = { ...((previous[JSON_KEYS.csu] ?? {}) as Record<string, unknown>) }
  csu[JSON_KEYS.estimatedDob] = form.dobEstimated
  if (form.nickname) csu.vulgo = form.nickname.trim()
  const ext: Record<string, unknown> = {
    ...previous,
    [JSON_KEYS.sex]: form.sex || null,
    [JSON_KEYS.nickname]: form.nickname.trim() || null,
    [JSON_KEYS.idNumber]: form.idNumber.trim() || null,
    [JSON_KEYS.phone]: form.phone.trim() || null,
    [JSON_KEYS.csu]: csu,
  }
  return JSON.stringify(ext)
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
