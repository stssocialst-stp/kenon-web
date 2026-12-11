import { describe, expect, it } from 'vitest'
import { expectedExits } from './PayrollListUploadPage'

describe('expectedExits', () => {
  it('sums suspended and graduated', () => expect(expectedExits('Suspensos (fora da lista) : 7\nGraduados (fora da lista) : 2')).toBe(9))
  it('works without graduated', () => expect(expectedExits('Suspensos (fora da lista) : 12')).toBe(12))
  it('null when absent', () => expect(expectedExits('nada')).toBeNull())
})

import { reportLines, summarize } from './PayrollListUploadPage'
describe('report', () => {
  it('unescapes \\n', () => expect(reportLines('a : 1\\nb : 2')).toEqual(['a : 1', 'b : 2']))
  it('summarizes', () => {
    const s = summarize('Linhas lidas : 10\nERROS : 2\nSuspensos (fora da lista) : 3\nVerificação final\n  NIB repetidos : 0')
    expect(s.head.map((h) => h.key)).toEqual(['total', 'errors', 'suspended'])
    expect(s.final).toEqual([['NIB repetidos', '0']])
  })
})
