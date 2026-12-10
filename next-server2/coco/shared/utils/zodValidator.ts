import { z, type ZodType } from 'zod'
import { throwError, ERROR_CODE } from '../../configs/errors.js'

export interface ValidationIssueDetail {
  path: string
  message: string
}

export const uuidSchema = z.string().trim().pipe(z.uuid('Invalid UUID format'))

export function zodValidator<T>(data: unknown, schema: ZodType<T>): T {
  const result = schema.safeParse(data)

  if (!result.success) {
    const details: ValidationIssueDetail[] = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message
    }))

    const first = details[0]
    const message = first?.path
      ? `${first.path}: ${first.message}`
      : (first?.message ?? 'Validation failed')

    throwError(ERROR_CODE.VALIDATION_ERROR, {
      message,
      details
    })
  }

  return result.data
}
