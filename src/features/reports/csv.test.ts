import { describe, expect, it } from 'vitest'
import { toCsv } from './csv'

describe('toCsv', () => {
  it('joins with semicolons and quotes cells that need it', () => {
    expect(toCsv([['Distrito', 'Total'], ['Água Grande', 10], ['a;b', 'diz "olá"']])).toBe('Distrito;Total\r\nÁgua Grande;10\r\n"a;b";"diz ""olá"""')
  })
})
