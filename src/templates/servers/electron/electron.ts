import type { ProjectConfig } from "../../../types.js"
import * as dep from './files/index.js'

export const electron = (options:ProjectConfig)=>{
 const files =[
{
  path:`/${options.sourceFolderName}/shared/utils/responder.ts`,
  file: `import type { ErrorCode } from '../../configs/errors/errorCodes'

export interface IpcSuccess<T = unknown> {
  ok: true
  data: T
  message?: string
}

export interface IpcError {
  ok: false
  code: ErrorCode
  message: string
  details?: unknown
}

export type IpcResponse<T = unknown> = IpcSuccess<T> | IpcError

export function isIpcResponse(value: unknown): value is IpcResponse {
  if (typeof value !== 'object' || value === null || !('ok' in value)) {
    return false
  }
  const obj = value as Record<string, unknown>
  if (obj.ok === true) return 'data' in obj
  if (obj.ok === false) return typeof obj.code === 'string' && typeof obj.message === 'string'
  return false
}

export function responder<T>(ok: true, data: T, message?: string): IpcSuccess<T>
export function responder(
  ok: false,
  code: ErrorCode,
  message: string,
  details?: unknown
): IpcError
export function responder<T>(
  ok: boolean,
  dataOrCode: T | ErrorCode,
  message?: string,
  details?: unknown
): IpcResponse<T> {
  if (ok) {
    const response: IpcSuccess<T> = {
      ok: true,
      data: dataOrCode as T
    }

    if (message !== undefined) {
      response.message = message
    }

    return response
  }

  const response: IpcError = {
    ok: false,
    code: dataOrCode as ErrorCode,
    message: message ?? (dataOrCode as ErrorCode)
  }

  if (details !== undefined) {
    response.details = details
  }

  return response
}
`
},
{
  path:`/${options.sourceFolderName}/shared/utils/zodValidator.ts`,
  file: dep.zodValidator
},
{
  path: `/${options.sourceFolderName}/shared/utils/zodValidator.test.ts`,
  file: dep.zodValidatorTest
},
{
  path:`/${options.sourceFolderName}/features/system-logs/index.ts`,
  file: dep.logIndex
},
{
  path:`/${options.sourceFolderName}/features/system-logs/logSchema.ts`,
  file: dep.logSchema
},
{
  path:`/${options.sourceFolderName}/features/user/index.ts`,
  file: dep.userIndex
},
{
  path:`/${options.sourceFolderName}/features/user/userSchema.ts`,
  file: dep.userSchema
},
{
  path:`/${options.sourceFolderName}/ipc/user.ipc.ts`,
  file: dep.userIpcs
},
{
  path:`/${options.sourceFolderName}/ipc/log.ipc.ts`,
  file: dep.logIpcs
},
{
  path:`/${options.sourceFolderName}/ipc/user.ipc.test.ts`,
  file: dep.userIpcsTest
},
{
  path:`/${options.sourceFolderName}/ipc/log.ipc.test.ts`,
  file: dep.logIpcsTest
},
{
  path:`/${options.sourceFolderName}/ipc/channels.ts`,
  file: dep.channels
},
{
  path:`/${options.sourceFolderName}/ipc/ipc.types.ts`,
  file: dep.ipcTypes
},
{
  path:`/${options.sourceFolderName}/ipc/testHelpers/mockIpcMain.help.ts`,
  file: dep.mockIpcMainHelp
},
{
  path:`/${options.sourceFolderName}/index.server.ts`,
  file: dep.indexServer
},
{
  path:`/${options.sourceFolderName}/index.server.test.ts`,
  file: dep.indexServerTest
},
{
  path:`/public/images/default-user.svg`,
  file: dep.defaultUserSvg
},
{
  path:`/README.md`,
  file: dep.electronReadme(options)
}

]

return files 
}
