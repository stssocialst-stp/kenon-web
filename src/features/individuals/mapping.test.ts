import { describe, expect, it } from 'vitest'
import { decodeId } from '../common/locations'
import { toSessionUser } from '../../auth/session'
import { readGroup } from '../groups/mapping'
import { buildJsonExt, emptyForm, readIndividual, validate } from './mapping'

describe('individual mapping', () => {
  it('requires names, sex, date of birth and district', () => {
    expect(Object.keys(validate(emptyForm)).sort()).toEqual(['districtId', 'dob', 'firstName', 'lastName', 'sex'])
  })
  it('rejects future dates and malformed NIB', () => {
    const e = validate({ ...emptyForm, firstName: 'A', lastName: 'B', sex: 'F', districtId: 'x', dob: '2999-01-01', nib: '123' })
    expect(e.dob).toBe('validation.dobFuture')
    expect(e.nib).toBe('validation.nib')
  })
  it('keeps unknown jsonExt keys and writes the confirmed CSU keys', () => {
    const form = { ...emptyForm, firstName: 'José', lastName: 'Neto', sex: 'M' as const, nickname: 'Zé', nib: '0001 2345', dob: '1980-01-01', dobEstimated: true }
    const out = JSON.parse(buildJsonExt(form, { origem: 'CSU', distrito: 'Lobata', csu2026: { respostas: { E2: 'Zé' } } }, 45))
    expect(out).toMatchObject({
      origem: 'CSU', distrito: 'Lobata', nome: 'José Neto', sexo: 'M', vulgo: 'Zé', nib: '00012345',
      csu2026: { dob_estimada: true, respostas: { E2: 'Zé', idade: 45 } },
    })
    expect(out.csu2026.vulgo).toBeUndefined()
    const known = JSON.parse(buildJsonExt({ ...form, dobEstimated: false }, out))
    expect(known.csu2026).toEqual({ dob_estimada: false, respostas: { E2: 'Zé' } })
  })
  it('prefers backend resolvers and normalises sex', () => {
    const v = readIndividual({ firstName: 'Ana', lastName: 'Neto', dob: '2000-01-01', sexo: 'Feminino', jsonExt: '{"vulgo":"Nini"}' })
    expect(v).toMatchObject({ fullName: 'Ana Neto', sex: 'F', nickname: 'Nini', kinshipToValidate: false, declaredAge: null })
  })
  it('reads nome, nib, legacy district, declared age and the kinship flag', () => {
    const v = readIndividual({
      firstName: 'Ana', lastName: 'Neto', dob: '1980-01-01',
      jsonExt: JSON.stringify({ nome: 'Ana Maria Neto', nib: '000123', distrito: 'Lembá', parentesco_por_validar: true, csu2026: { dob_estimada: true, respostas: { idade: '46' } } }),
    })
    expect(v).toMatchObject({ fullName: 'Ana Maria Neto', nib: '000123', legacyDistrict: 'Lembá', dobEstimated: true, declaredAge: 46, kinshipToValidate: true })
  })
})

describe('helpers', () => {
  it('decodes Relay ids to legacy integer ids', () => {
    expect(decodeId(btoa('LocationGQLType:42'))).toBe(42)
    expect(decodeId('7')).toBe(7)
  })
  it('reads the openIMIS current_user payload from i_user', () => {
    const u = toSessionUser({ id: 1, i_user: { username: 'mneto', first_name: 'Maria', last_name: 'Neto', language: 'fr', rights: ['159001', 159002], roles: [{ name: 'Operador' }], locations: [{ name: 'Lobata', type: 'D' }] } })
    expect(u).toMatchObject({ username: 'mneto', displayName: 'Maria Neto', initials: 'MN', roles: ['Operador'], language: 'fr', locations: [{ name: 'Lobata', type: 'D' }] })
    expect(u.rights.has(159001)).toBe(true)
  })
  it('falls back to a flat current_user payload', () => {
    const u = toSessionUser({ id: 1, username: 'mneto', first_name: 'Maria', last_name: 'Neto', rights: [159001], roles: ['Operador'] })
    expect(u).toMatchObject({ displayName: 'Maria Neto', roles: ['Operador'], language: 'pt' })
    expect(u.rights.has(159001)).toBe(true)
  })
  it('reads PMT and PFV status from the household or its head', () => {
    expect(readGroup(null, JSON.stringify({ PMT: 6.123456, estado_pfv: 'Elegível' }))).toEqual({ pmtScore: 6.123456, pfvStatus: 'Elegível' })
    expect(readGroup('{"PMT":"7.5"}', '{"PMT":6}')).toMatchObject({ pmtScore: 7.5 })
    expect(readGroup('{}', null)).toEqual({ pmtScore: null, pfvStatus: null })
  })
})
