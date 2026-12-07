import { describe, expect, it } from 'vitest'
import { CreateIndividualMutation } from '../features/individuals/queries'
import { db } from '../mocks/store'
import { loginAs } from '../test/session'
import { MutationFailedError, parseMutationError, runAsyncMutation } from './asyncMutation'
import { journal } from './journal'

describe('parseMutationError', () => {
  it('reads the openIMIS JSON error list', () => {
    expect(parseMutationError('[{"message":"Falhou","detail":"campo x"}]')).toEqual(['Falhou — campo x'])
  })
  it('falls back to raw text', () => {
    expect(parseMutationError('boom')).toEqual(['boom'])
    expect(parseMutationError(null)).toEqual([])
  })
})

describe('runAsyncMutation', () => {
  const input = { firstName: 'Lúcia', lastName: 'Teste', dob: '1990-03-04', jsonExt: JSON.stringify({ sexo: 'F', num_doc_id: '999001' }), locationId: 3 }

  it('polls mutationLogs until success and records it in the journal', async () => {
    loginAs('admin')
    const cmid = await runAsyncMutation(CreateIndividualMutation, input, 'Inscrever Lúcia Teste', { interval: 10 })
    expect(db.individuals.find((i) => i.clientMutationId === cmid)?.lastName).toBe('Teste')
    expect(journal.getSnapshot().find((e) => e.clientMutationId === cmid)?.status).toBe('success')
  })

  it('surfaces backend errors from the mutation log', async () => {
    loginAs('admin')
    const clash = db.individuals.find((i) => (i.jsonExt as Record<string, unknown>).num_doc_id)!
    const dup = { ...input, jsonExt: JSON.stringify({ num_doc_id: (clash.jsonExt as Record<string, unknown>).num_doc_id }) }
    const err = await runAsyncMutation(CreateIndividualMutation, dup, 'Duplicado', { interval: 10 }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(MutationFailedError)
    expect((err as MutationFailedError).message).toMatch(/Já existe um indivíduo/)
  })
})
