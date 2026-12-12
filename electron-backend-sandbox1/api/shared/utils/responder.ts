import type { ErrorCode } from '../../configs/errors/errorCodes'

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
