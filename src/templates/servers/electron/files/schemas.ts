/**
 * logSchema, userSchema
 */
export const logSchema = `import { z } from 'zod'
import { uuidSchema } from '../../shared/utils/zodValidator.js'

export const ALLOWED_LOG_SEARCH_FIELDS = ['levelName', 'message', 'type', 'hostname'] as const
export const ALLOWED_LOG_SORT_FIELDS = ['id', 'time', 'createdAt', 'levelCode'] as const
export const ALLOWED_LOG_ORDERS = ['ASC', 'DESC'] as const

export const logIdSchema = uuidSchema

export const logQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(5),
    searchField: z.enum(ALLOWED_LOG_SEARCH_FIELDS).default('levelName'),
    search: z
      .string()
      .trim()
      .nullish()
      .transform((val) => val ?? ''),
    sortBy: z.enum(ALLOWED_LOG_SORT_FIELDS).default('id'),
    order: z
      .enum(['ASC', 'DESC', 'asc', 'desc'])
      .transform((val) => val.toUpperCase() as 'ASC' | 'DESC')
      .default('DESC')
  })
  .prefault({})

export const updateLogSchema = z.object({
  keep: z.boolean()
})

export type LogQueryInput = z.input<typeof logQuerySchema>
export type LogQuery = z.infer<typeof logQuerySchema>
export type UpdateLogInput = z.infer<typeof updateLogSchema>`

export const userSchema = `import { z } from 'zod'
import { uuidSchema } from '../../shared/utils/zodValidator.js'

export const userIdSchema = uuidSchema

export const createUserSchema = z.object({
  email: z.string().trim().pipe(z.email('Invalid email format')),
  password: z.string().trim().min(1, 'Password is required')
})

export const updateProfileSchema = z.object({
  email: z.string().trim().pipe(z.email('Invalid email format')),
  name: z.string().trim().min(1, 'Name is required'),
  nickname: z.string().trim().min(1, 'Nickname is required'),
  picture: z.string().trim()
})

export const changePasswordSchema = z.object({
  id: uuidSchema,
  password: z.string().trim().min(1, 'Password is required'),
  newPassword: z.string().trim().min(1, 'New password is required')
})

export const upgradeUserSchema = z.object({
  role: z.string().trim().min(1, 'Role is required'),
  enabled: z.boolean()
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type UpgradeUserInput = z.infer<typeof upgradeUserSchema>`