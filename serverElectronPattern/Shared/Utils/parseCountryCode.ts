import countries from 'i18n-iso-countries'

const validCountryCodes = new Set(
  Object.keys(countries.getAlpha2Codes())
)

export function parseCountryCode(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined

  const code = value.trim().toUpperCase()

  if (!/^[A-Z]{2}$/.test(code)) return undefined
  if (!validCountryCodes.has(code)) return undefined

  return code
}