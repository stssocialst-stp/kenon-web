import { describe, expect, it, vi } from 'vitest'
import { IndividualListQuery } from '../features/individuals/queries'
import { expireAccessToken } from '../mocks/resolvers'
import { loginAs } from '../test/session'
import { ForbiddenError, GraphQLRequestError, UnauthenticatedError, gqlRequest } from './client'
import { graphql } from '../gql'

describe('gqlRequest', () => {
  it('refreshes an expired access token transparently', async () => {
    loginAs('admin')
    expireAccessToken()
    const data = await gqlRequest(IndividualListQuery, { first: 1 })
    expect(data.individual?.totalCount).toBeGreaterThan(100)
  })

  it('emits session-expired when there is no session at all', async () => {
    const onExpired = vi.fn()
    window.addEventListener('kenon:session-expired', onExpired)
    await expect(gqlRequest(IndividualListQuery, { first: 1 })).rejects.toBeInstanceOf(UnauthenticatedError)
    expect(onExpired).toHaveBeenCalledOnce()
    window.removeEventListener('kenon:session-expired', onExpired)
  })

  it('reports a missing right as Forbidden, not as a logout', async () => {
    loginAs('operador')
    const DeleteSomething = graphql(`
      mutation TestDelete($input: DeleteIndividualMutationInput!) {
        deleteIndividual(input: $input) {
          clientMutationId
        }
      }
    `)
    await expect(gqlRequest(DeleteSomething, { input: { ids: [] } })).rejects.toBeInstanceOf(ForbiddenError)
  })

  it('rejects queries that do not exist in the real schema', async () => {
    loginAs('admin')
    const bogus = { toString: () => 'query { individual { edges { node { notAField } } } }' } as never
    await expect(gqlRequest(bogus)).rejects.toBeInstanceOf(GraphQLRequestError)
  })
})
