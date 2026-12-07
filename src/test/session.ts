import { db, saveSession } from '../mocks/store'

/** Starts a mock session as if the user had logged in. */
export function loginAs(username: 'admin' | 'operador') {
  db.session = { username, accessValid: true }
  saveSession()
}
