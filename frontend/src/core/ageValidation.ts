export const MIN_AGE = 18

export type DateOfBirthError = 'required' | 'invalid' | 'underage' | 'future'
export type PreferredAgeError = 'invalid' | 'below-minimum'

export interface PreferredAgeErrors {
  min?: PreferredAgeError
  max?: PreferredAgeError
  range?: 'min-greater-than-max'
}

function localDateParts(date: Date): [number, number, number] {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
}

function parseDateOnly(value: string): [number, number, number] | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const [, yearText, monthText, dayText] = match
  const parts: [number, number, number] = [Number(yearText), Number(monthText), Number(dayText)]
  const parsed = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
  if (
    parsed.getUTCFullYear() !== parts[0] ||
    parsed.getUTCMonth() + 1 !== parts[1] ||
    parsed.getUTCDate() !== parts[2]
  ) return null
  return parts
}

export function getAgeFromDob(dob: string, today = new Date()): number | null {
  const birth = parseDateOnly(dob)
  if (!birth) return null
  const [year, month, day] = localDateParts(today)
  const [birthYear, birthMonth, birthDay] = birth
  let age = year - birthYear
  if (month < birthMonth || (month === birthMonth && day < birthDay)) age -= 1
  return age
}

export function validateDateOfBirth(dob: string, today = new Date()): DateOfBirthError | null {
  if (!dob.trim()) return 'required'
  const birth = parseDateOnly(dob)
  if (!birth) return 'invalid'
  const [year, month, day] = localDateParts(today)
  const [birthYear, birthMonth, birthDay] = birth
  if (
    birthYear > year ||
    (birthYear === year && birthMonth > month) ||
    (birthYear === year && birthMonth === month && birthDay > day)
  ) return 'future'
  const age = getAgeFromDob(dob, today)
  return age !== null && age < MIN_AGE ? 'underage' : null
}

export function latestAllowedDob(today = new Date()): string {
  const [currentYear, month, currentDay] = localDateParts(today)
  const year = currentYear - MIN_AGE
  const lastDayOfMonth = new Date(year, month, 0).getDate()
  const day = Math.min(currentDay, lastDayOfMonth)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${year}-${pad(month)}-${pad(day)}`
}

function validatePreferredAge(value: string): PreferredAgeError | undefined {
  if (!value.trim()) return undefined
  const age = Number(value)
  if (!Number.isSafeInteger(age)) return 'invalid'
  if (age < MIN_AGE) return 'below-minimum'
  return undefined
}

export function validatePreferredAges(minAge: string, maxAge: string): PreferredAgeErrors {
  const min = validatePreferredAge(minAge)
  const max = validatePreferredAge(maxAge)
  const minValue = minAge.trim() ? Number(minAge) : null
  const maxValue = maxAge.trim() ? Number(maxAge) : null
  const range =
    minValue !== null && maxValue !== null && min === undefined && max === undefined && minValue > maxValue
      ? 'min-greater-than-max'
      : undefined
  return {
    ...(min ? { min } : {}),
    ...(max ? { max } : {}),
    ...(range ? { range } : {}),
  }
}
