import { z } from 'zod'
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
export type UpgradeUserInput = z.infer<typeof upgradeUserSchema>