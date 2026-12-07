import { describe, expect, it } from 'vitest'
import pt from './locales/pt.json'
import en from './locales/en.json'
import fr from './locales/fr.json'

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v as object, `${p}${k}.`) : [`${p}${k}`]))

describe('translations', () => {
  it('EN and FR have exactly the same keys as PT', () => {
    const base = keys(pt).sort()
    expect(keys(en).sort()).toEqual(base)
    expect(keys(fr).sort()).toEqual(base)
  })
})
