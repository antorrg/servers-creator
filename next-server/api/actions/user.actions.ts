'use server'

import { withErrorHandler } from '../configs/errors.js'
import { responder } from '../shared/utils/responder.js'
import * as userFeature from '../features/user/index.js'
import type {
  CreateUserInput,
  UpdateProfileInput,
  ChangePasswordInput,
  UpgradeUserInput
} from '../features/user/userSchema.js'

export async function getAllUsersAction() {
  return await withErrorHandler(async () => {
    const result = await userFeature.getAllUsers()
    return responder(true, result)
  }, 'getAllUsersAction')
}

export async function getUserByIdAction(userId: string) {
  return await withErrorHandler(async () => {
    const result = await userFeature.getUserById(userId)
    return responder(true, result)
  }, 'getUserByIdAction')
}

export async function createUserAction(data: CreateUserInput) {
  return await withErrorHandler(async () => {
    const result = await userFeature.createUser(data)
    return responder(true, result)
  }, 'createUserAction')
}

export async function updateUserProfileAction(
  userId: string,
  data: UpdateProfileInput
) {
  return await withErrorHandler(async () => {
    const result = await userFeature.updateUserProfile(userId, data)
    return responder(true, result)
  }, 'updateUserProfileAction')
}

export async function changePasswordAction(data: ChangePasswordInput) {
  return await withErrorHandler(async () => {
    const result = await userFeature.changePassword(data)
    return responder(true, result)
  }, 'changePasswordAction')
}

export async function upgradeUserAction(
  userId: string,
  data: UpgradeUserInput
) {
  return await withErrorHandler(async () => {
    const result = await userFeature.upgradeUser(userId, data)
    return responder(true, result)
  }, 'upgradeUserAction')
}

export async function deleteUserAction(userId: string) {
  return await withErrorHandler(async () => {
    const result = await userFeature.deleteUser(userId)
    return responder(true, result)
  }, 'deleteUserAction')
}
