import { wrapIpcHandler } from '../configs/errors'
import * as userFeature from '../features/user/index'
import { USER_CHANNELS } from './channels'
import type {
  IpcMainAdapter,
  GetUserByIdPayload,
  CreateUserPayload,
  UpdateUserProfilePayload,
  ChangePasswordPayload,
  UpgradeUserPayload,
  DeleteUserPayload
} from './ipc.types'

export { USER_CHANNELS }

export function registerUserIpc(ipc: IpcMainAdapter): void {
  ipc.handle(
    USER_CHANNELS.GET_ALL,
    wrapIpcHandler(async () => {
      return await userFeature.getAllUsers()
    }, USER_CHANNELS.GET_ALL)
  )

  ipc.handle(
    USER_CHANNELS.GET_BY_ID,
    wrapIpcHandler(async (_event, payload: GetUserByIdPayload) => {
      return await userFeature.getUserById(payload?.userId)
    }, USER_CHANNELS.GET_BY_ID)
  )

  ipc.handle(
    USER_CHANNELS.CREATE,
    wrapIpcHandler(async (_event, payload: CreateUserPayload) => {
      return await userFeature.createUser(payload)
    }, USER_CHANNELS.CREATE)
  )

  ipc.handle(
    USER_CHANNELS.UPDATE_PROFILE,
    wrapIpcHandler(async (_event, payload: UpdateUserProfilePayload) => {
      return await userFeature.updateUserProfile(payload?.userId, payload?.data)
    }, USER_CHANNELS.UPDATE_PROFILE)
  )

  ipc.handle(
    USER_CHANNELS.CHANGE_PASSWORD,
    wrapIpcHandler(async (_event, payload: ChangePasswordPayload) => {
      return await userFeature.changePassword(payload)
    }, USER_CHANNELS.CHANGE_PASSWORD)
  )

  ipc.handle(
    USER_CHANNELS.UPGRADE,
    wrapIpcHandler(async (_event, payload: UpgradeUserPayload) => {
      return await userFeature.upgradeUser(payload?.userId, payload?.data)
    }, USER_CHANNELS.UPGRADE)
  )

  ipc.handle(
    USER_CHANNELS.DELETE,
    wrapIpcHandler(async (_event, payload: DeleteUserPayload) => {
      return await userFeature.deleteUser(payload?.userId)
    }, USER_CHANNELS.DELETE)
  )
}

export function unregisterUserIpc(ipc: IpcMainAdapter): void {
  if (!ipc.removeHandler) return
  for (const channel of Object.values(USER_CHANNELS)) {
    ipc.removeHandler(channel)
  }
}
