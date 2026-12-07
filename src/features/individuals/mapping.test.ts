import { describe, expect, it } from 'vitest'
import { decodeId } from '../common/locations'
import { toSessionUser } from '../../auth/session'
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
  it('keeps unknown jsonExt keys when saving', () => {
    const out = JSON.parse(buildJsonExt({ ...emptyForm, sex: 'M', nickname: 'Zé', dobEstimated: true }, { origem: 'CSU', csu2026: { nome: 'X' } }))
    expect(out).toMatchObject({ origem: 'CSU', sexo: 'M', vulgo: 'Zé', csu2026: { nome: 'X', dob_estimada: true, vulgo: 'Zé' } })
  })
  it('prefers backend resolvers and normalises sex', () => {
    const v = readIndividual({ firstName: 'Ana', lastName: 'Neto', dob: '2000-01-01', sexo: 'Feminino', jsonExt: '{"vulgo":"Nini"}' })
    expect(v).toMatchObject({ fullName: 'Ana Neto', sex: 'F', nickname: 'Nini' })
  })
})

describe('helpers', () => {
  it('decodes Relay ids to legacy integer ids', () => {
    expect(decodeId(btoa('LocationGQLType:42'))).toBe(42)
    expect(decodeId('7')).toBe(7)
  })
  it('normalises the current_user payload', () => {
    const u = toSessionUser({ id: 1, username: 'mneto', i_user: { other_names: 'Maria', last_name: 'Neto' }, rights: ['159001', 159002], roles: [{ name: 'Operador' }] })
    expect(u).toMatchObject({ displayName: 'Maria Neto', initials: 'MN', roles: ['Operador'] })
    expect(u.rights.has(159001)).toBe(true)
  })
})
