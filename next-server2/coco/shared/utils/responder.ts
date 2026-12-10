import type { ErrorCode } from '../../configs/errors/errorCodes.js'

export interface ActionSuccess<T = unknown> {
  ok: true
  data: T
  message?: string
}

export interface ActionError {
  ok: false
  code: ErrorCode
  message: string
  details?: unknown
}

export type ActionResponse<T = unknown> = ActionSuccess<T> | ActionError

export function responder<T>(ok: true, data: T, message?: string): ActionSuccess<T>
export function responder(
  ok: false,
  code: ErrorCode,
  message: string,
  details?: unknown
): ActionError
export function responder<T>(
  ok: boolean,
  dataOrCode: T | ErrorCode,
  message?: string,
  details?: unknown
): ActionResponse<T> {
  if (ok) {
    const response: ActionSuccess<T> = {
      ok: true,
      data: dataOrCode as T
    }

    if (message !== undefined) {
      response.message = message
    }

    return response
  }

  const response: ActionError = {
    ok: false,
    code: dataOrCode as ErrorCode,
    message: message ?? (dataOrCode as ErrorCode)
  }

  if (details !== undefined) {
    response.details = details
  }

  return response
}
