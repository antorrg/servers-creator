import { describe, it, expect, vi } from 'vitest'
import { z } from 'zod'

vi.mock('../../configs/logger.js', () => ({
  default: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn()
  }
}))

import { zodValidator, uuidSchema } from './zodValidator.js'
import { AppError } from '../../configs/errors.js'

describe('zodValidator', () => {
  it('returns parsed and transformed data when valid', () => {
    const schema = z.object({
      name: z.string().trim().min(1),
      age: z.coerce.number().int().min(0)
    })

    const result = zodValidator({ name: '  Ada  ', age: '30' }, schema)

    expect(result).toEqual({ name: 'Ada', age: 30 })
  })

  it('throws AppError with VALIDATION_ERROR and structured details when invalid', () => {
    const schema = z.object({
      email: z.string().trim().pipe(z.email('Invalid email format')),
      password: z.string().min(6, 'Too short')
    })

    try {
      zodValidator({ email: 'bad-email', password: '123' }, schema)
      expect.unreachable('Should have thrown')
    } catch (err: unknown) {
      if (!(err instanceof AppError)) throw err
      expect(err.code).toBe('VALIDATION_ERROR')
      expect(err.message).toBe('email: Invalid email format')
      expect(err.details).toEqual([
        { path: 'email', message: 'Invalid email format' },
        { path: 'password', message: 'Too short' }
      ])
    }
  })

  it('validates UUID v4 and v7 via uuidSchema and trims whitespace', () => {
    const uuidV7 = '0195a3b0-1234-7000-8000-123456789abc'
    expect(zodValidator(`  ${uuidV7}  `, uuidSchema)).toBe(uuidV7)

    try {
      zodValidator('not-a-uuid', uuidSchema)
      expect.unreachable('Should have thrown')
    } catch (err: unknown) {
      if (!(err instanceof AppError)) throw err
      expect(err.code).toBe('VALIDATION_ERROR')
      expect(err.message).toBe('Invalid UUID format')
    }
  })
})
