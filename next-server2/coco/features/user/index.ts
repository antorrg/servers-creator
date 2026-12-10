import { userService } from '../../shared/dependencies.js'
import { zodValidator } from '../../shared/utils/zodValidator.js'
import type { IUser } from './User.interfaces.js'
import * as sch from './userSchema.js'

export async function getAllUsers(): Promise<IUser[]> {
  return await userService.getAllUsers()
}

export async function getUserById(userId: string): Promise<IUser | null> {
  return await userService.getUserById(zodValidator(userId, sch.userIdSchema))
}

export async function createUser(data: sch.CreateUserInput): Promise<IUser> {
  return await userService.registerUser(zodValidator(data, sch.createUserSchema))
}

export async function updateUserProfile(
  userId: string,
  data: sch.UpdateProfileInput
): Promise<IUser> {
  const validId = zodValidator(userId, sch.userIdSchema)
  const validData = zodValidator(data, sch.updateProfileSchema)
  return await userService.updateProfile(validId, validData)
}

export async function changePassword(data: sch.ChangePasswordInput): Promise<IUser> {
  return await userService.changePassword(zodValidator(data, sch.changePasswordSchema))
}

export async function upgradeUser(
  userId: string,
  data: sch.UpgradeUserInput
): Promise<IUser> {
  const validId = zodValidator(userId, sch.userIdSchema)
  const validData = zodValidator(data, sch.upgradeUserSchema)
  return await userService.upgradeUser(validId, validData)
}

export async function deleteUser(userId: string): Promise<string> {
  return await userService.deleteUser(zodValidator(userId, sch.userIdSchema))
}
