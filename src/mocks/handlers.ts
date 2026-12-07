import { buildSchema, graphql as execute, type GraphQLSchema } from 'graphql'
import { delay, http, HttpResponse } from 'msw'
import sdl from '../../schema/kenon.graphql?raw'
import { rootValue } from './resolvers'
import { currentUser, loadSession, mockConfig } from './store'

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
]
