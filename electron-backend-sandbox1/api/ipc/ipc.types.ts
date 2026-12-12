import type { IpcInvokeEvent } from '../configs/errors'
import type {
  CreateUserInput,
  UpdateProfileInput,
  ChangePasswordInput,
  UpgradeUserInput
} from '../features/user/userSchema'
import type { LogQueryInput, UpdateLogInput } from '../features/system-logs/logSchema'

/**
 * Contrato mínimo compatible con `Electron.IpcMain` (`ipcMain` de `'electron'`)
 * y con `createMockIpcMain()` para tests unitarios/E2E sin requerir el binario de Electron.
 */
export interface IpcMainAdapter {
  handle(
    channel: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Compatible con la firma genérica de Electron.IpcMain.handle
    listener: (event: IpcInvokeEvent, ...args: any[]) => Promise<unknown> | unknown
  ): void
  removeHandler?(channel: string): void
}

// ==========================================
// USER IPC PAYLOAD TYPES (single payload object)
// ==========================================

export interface GetUserByIdPayload {
  userId: string
}

export type CreateUserPayload = CreateUserInput

export interface UpdateUserProfilePayload {
  userId: string
  data: UpdateProfileInput
}

export type ChangePasswordPayload = ChangePasswordInput

export interface UpgradeUserPayload {
  userId: string
  data: UpgradeUserInput
}

export interface DeleteUserPayload {
  userId: string
}

// ==========================================
// LOG IPC PAYLOAD TYPES (single payload object)
// ==========================================

export type GetAllLogsPayload = LogQueryInput | undefined

export interface GetLogByIdPayload {
  id: string
}

export interface UpdateLogPayload {
  id: string
  data: UpdateLogInput
}

export interface DeleteLogPayload {
  id: string
}
