import {
  type AppErrorOptions,
  type IpcInvokeEvent,
  type IpcHandlerError,
  AppError,
  throwError,
  processError,
  normalizeError,
  handleIpcError,
  wrapIpcHandler
} from './errors/errorHandlers'
import { ERROR_CODE, type ErrorCode } from './errors/errorCodes'

export {
  AppError,
  normalizeError,
  throwError,
  processError,
  handleIpcError,
  wrapIpcHandler,
  ERROR_CODE
}

export type {
  AppErrorOptions,
  IpcInvokeEvent,
  IpcHandlerError,
  ErrorCode
}
