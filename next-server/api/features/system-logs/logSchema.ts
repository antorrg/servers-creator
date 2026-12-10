import { z } from 'zod'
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
export type UpdateLogInput = z.infer<typeof updateLogSchema>