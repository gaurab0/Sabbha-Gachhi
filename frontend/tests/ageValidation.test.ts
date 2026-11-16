import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getAgeFromDob,
  latestAllowedDob,
  MIN_AGE,
  validateDateOfBirth,
  validatePreferredAges,
} from '../src/core/ageValidation.ts'

const today = new Date(2026, 5, 15)

test('registration accepts a user who turns MIN_AGE today', () => {
  assert.equal(MIN_AGE, 18)
  assert.equal(getAgeFromDob('2008-06-15', today), 18)
  assert.equal(validateDateOfBirth('2008-06-15', today), null)
  assert.equal(latestAllowedDob(today), '2008-06-15')
})

test('registration rejects someone whose birthday is tomorrow', () => {
  assert.equal(getAgeFromDob('2008-06-16', today), 17)
  assert.equal(validateDateOfBirth('2008-06-16', today), 'underage')
})

test('registration handles empty, malformed, impossible, and future dates', () => {
  assert.equal(validateDateOfBirth('', today), 'required')
  assert.equal(validateDateOfBirth('not-a-date', today), 'invalid')
  assert.equal(validateDateOfBirth('2008-02-30', today), 'invalid')
  assert.equal(validateDateOfBirth('2026-06-16', today), 'future')
})

test('preferred ages reject values below MIN_AGE in either field', () => {
  assert.equal(validatePreferredAges('17', '30').min, 'below-minimum')
  assert.equal(validatePreferredAges('-1', '').min, 'below-minimum')
  assert.equal(validatePreferredAges('21', '17').max, 'below-minimum')
})

test('preferred minimum cannot exceed preferred maximum', () => {
  assert.equal(validatePreferredAges('31', '30').range, 'min-greater-than-max')
})

test('blank preferred ages are optional and valid ranges pass', () => {
  assert.deepEqual(validatePreferredAges('', ''), {})
  assert.deepEqual(validatePreferredAges('21', ''), {})
  assert.deepEqual(validatePreferredAges('', '30'), {})
  assert.deepEqual(validatePreferredAges('21', '30'), {})
})

test('preferred ages reject negative, fractional, nonnumeric, and unsafe values', () => {
  for (const value of ['18.5', 'abc', '1e999', '9007199254740992']) {
    assert.equal(validatePreferredAges(value, '').min, 'invalid', value)
  }
})
