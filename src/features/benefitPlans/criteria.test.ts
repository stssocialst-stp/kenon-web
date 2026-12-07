import { describe, expect, it } from 'vitest'
import { criteriaJsonExt, fromCondition, toCondition } from './criteria'

describe('eligibility criteria', () => {
  it('round-trips the openIMIS condition string', () => {
    expect(toCondition({ field: 'PMT', op: 'lt', value: ' 500 ' })).toBe('PMT__lt__integer=500')
    expect(fromCondition('estado_pfv__exact__string=ativo')).toEqual({ field: 'estado_pfv', op: 'exact', value: 'ativo' })
  })
  it('keys criteria by POTENTIAL and skips empty rules', () => {
    expect(criteriaJsonExt([{ field: 'PMT', op: 'lt', value: '' }])).toBeNull()
    expect(JSON.parse(criteriaJsonExt([{ field: 'PMT', op: 'lt', value: '500' }])!)).toEqual({ advanced_criteria: { POTENTIAL: [{ custom_filter_condition: 'PMT__lt__integer=500' }] } })
  })
})
