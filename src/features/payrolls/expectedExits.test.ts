import { describe, expect, it } from 'vitest'
import { expectedExits } from './PayrollListUploadPage'

describe('expectedExits', () => {
  it('sums suspended and graduated', () => expect(expectedExits('Suspensos (fora da lista) : 7\nGraduados (fora da lista) : 2')).toBe(9))
  it('works without graduated', () => expect(expectedExits('Suspensos (fora da lista) : 12')).toBe(12))
  it('null when absent', () => expect(expectedExits('nada')).toBeNull())
})
