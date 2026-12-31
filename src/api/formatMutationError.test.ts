import { describe, expect, it } from 'vitest'
import '../i18n'
import { formatMutationError } from './asyncMutation'

describe('formatMutationError', () => {
  it('translates a known key and drops the technical prefix', () => {
    const m = formatMutationError("Failed to process CreateGroupIndividualMutation mutation — ['mutation.individual_group_location_mismatch']")
    expect(m).not.toMatch(/Failed to process|mutation\./)
  })
  it('turns duplicate key errors into a sentence', () => {
    expect(formatMutationError('duplicate key value violates unique constraint "x" DETAIL: Key ("A", "B")=(17, BIM1) already exists.')).not.toMatch(/duplicate key/)
  })
  it('hides server crashes', () => {
    expect(formatMutationError("The mutation threw a <class 'TypeError'>, check logs for details")).not.toMatch(/TypeError/)
  })
})
