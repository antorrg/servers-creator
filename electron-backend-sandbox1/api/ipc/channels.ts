export const USER_CHANNELS = {
  GET_ALL: 'user:getAll',
  GET_BY_ID: 'user:getById',
  CREATE: 'user:create',
  UPDATE_PROFILE: 'user:updateProfile',
  CHANGE_PASSWORD: 'user:changePassword',
  UPGRADE: 'user:upgrade',
  DELETE: 'user:delete'
} as const

export const LOG_CHANNELS = {
  GET_ALL: 'logs:getAll',
  GET_BY_ID: 'logs:getById',
  UPDATE: 'logs:update',
  DELETE: 'logs:delete',
  DELETE_ALL: 'logs:deleteAll'
} as const

export const ALL_IPC_CHANNELS = [
  ...Object.values(USER_CHANNELS),
  ...Object.values(LOG_CHANNELS)
] as const

export type UserChannel = (typeof USER_CHANNELS)[keyof typeof USER_CHANNELS]
export type LogChannel = (typeof LOG_CHANNELS)[keyof typeof LOG_CHANNELS]
export type IpcChannel = (typeof ALL_IPC_CHANNELS)[number]
