import { describe, expect, it } from 'vitest'
import { sessionCode, weekdayCode } from './sessionCode'

describe('sessionCode', () => {
  it('builds the code from district, module and month', () => {
    expect(sessionCode('AG', 'MO03', '2026-12-09')).toBe('AG-MO03-DEZ-2026')
    expect(sessionCode('AG', 'MO03', '2026-12-11', 1)).toBe('AG-MO03-DEZ-2026-2')
  })
  it('derives the weekday', () => {
    expect(weekdayCode('2026-12-09')).toBe('QUA')
    expect(weekdayCode('2026-12-13')).toBe('DOM')
  })
})
