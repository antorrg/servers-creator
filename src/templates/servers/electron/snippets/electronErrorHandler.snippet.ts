export const electronErrorHandlerSnippet = {
  imports: `import {
  responder,
  isIpcResponse,
  type IpcError,
  type IpcResponse
} from '../../shared/utils/responder.js'`,
  handler: `
// ==========================================
// Electron IPC adapter
// ==========================================

export type IpcInvokeEvent = unknown
export type IpcHandlerError = IpcError

export function handleIpcError(err: unknown, context: string): IpcError {
  const appError = normalizeError(err)

  if (context && appError.contexts.at(-1) !== context) {
    appError.contexts.push(context)
  }

  if (loggerActive) logger.error(appError)

  const safeDetails = appError.details instanceof Error ? undefined : appError.details

  return responder(false, appError.code, appError.message, safeDetails)
}

export function wrapIpcHandler<TPayload = unknown, TResult = unknown>(
  handler: (event: IpcInvokeEvent, payload: TPayload) => Promise<TResult> | TResult,
  context: string
): (event: IpcInvokeEvent, payload: TPayload) => Promise<IpcResponse<TResult>> {
  return async (event: IpcInvokeEvent, payload: TPayload): Promise<IpcResponse<TResult>> => {
    try {
      const result = await handler(event, payload)
      if (isIpcResponse(result)) {
        return result as IpcResponse<TResult>
      }
      return responder(true, result)
    } catch (err: unknown) {
      return handleIpcError(err, context)
    }
  }
}
  `
}
export const electronErrorHandlerTestSnippet = {
  imports: `import { responder } from '../../shared/utils/responder.js'`,
  handler: `
  describe('Electron IPC (wrapIpcHandler)', () => {
    const fakeEvent = {}

    it('wraps raw return values in { ok: true, data }', async () => {
      const wrapped = eh.wrapIpcHandler(async (_event, payload: { name: string }) => {
        return { id: '1', name: payload.name }
      }, 'user:create')

      const result = await wrapped(fakeEvent, { name: 'Ada' })

      expect(result).toEqual({ ok: true, data: { id: '1', name: 'Ada' } })
      expect(logger.error).not.toHaveBeenCalled()
    })

    it('passes through responder(true, data, message) without double-wrapping', async () => {
      const wrapped = eh.wrapIpcHandler(async () => {
        return responder(true, { id: '1' }, 'Log updated')
      }, 'logs:update')

      const result = await wrapped(fakeEvent, undefined)

      expect(result).toEqual({
        ok: true,
        data: { id: '1' },
        message: 'Log updated'
      })
      expect(logger.error).not.toHaveBeenCalled()
    })

    it('handles AppError properly, appends IPC channel context and logs it', async () => {
      const error = new AppError('RESOURCE_NOT_FOUND', 'User not found')
      const wrapped = eh.wrapIpcHandler(async () => {
        throw error
      }, 'user:getById')

      const result = await wrapped(fakeEvent, undefined)

      expect(logger.error).toHaveBeenCalledWith(error)
      expect(error.contexts).toEqual(['user:getById'])
      expect(result).toEqual({
        ok: false,
        code: 'RESOURCE_NOT_FOUND',
        message: 'User not found'
      })
    })

    it('normalizes standard Error to UNEXPECTED_ERROR and never leaks Error in details', async () => {
      const stdError = new Error('Disk full')
      const wrapped = eh.wrapIpcHandler(async () => {
        try {
          throw stdError
        } catch (err) {
          eh.processError(err, 'SqliteRepo')
        }
      }, 'user:create')

      const result = await wrapped(fakeEvent, undefined)

      expect(logger.error).toHaveBeenCalledTimes(1)
      const logged = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
      expect(logged.contexts).toEqual(['SqliteRepo', 'user:create'])
      expect(logged.cause).toBe(stdError)
      expect(result).toEqual({
        ok: false,
        code: 'UNEXPECTED_ERROR',
        message: 'Disk full'
      })
    })

    it('normalizes string error codes and explicit object details', async () => {
      const wrappedString = eh.wrapIpcHandler(async () => {
        throw 'ACCESS_DENIED'
      }, 'user:delete')
      expect(await wrappedString(fakeEvent, undefined)).toEqual({
        ok: false,
        code: 'ACCESS_DENIED',
        message: 'ACCESS_DENIED'
      })

      const wrappedObj = eh.wrapIpcHandler(async () => {
        throw { code: 'VALIDATION_ERROR', message: 'Bad email', details: [{ path: 'email', message: 'Invalid' }] }
      }, 'user:create')
      expect(await wrappedObj(fakeEvent, undefined)).toEqual({
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Bad email',
        details: [{ path: 'email', message: 'Invalid' }]
      })
    })

    it('skips logging when LOG_ERRORS is false', async () => {
      process.env.LOG_ERRORS = 'false'
      try {
        vi.resetModules()
        const freshEh = await import('./errorHandlers.js')
        const freshLogger = (await import('../logger.js')).default

        const wrapped = freshEh.wrapIpcHandler(async () => {
          freshEh.throwError('UNAUTHORIZED', 'No access')
        }, 'user:delete')

        const result = await wrapped(fakeEvent, undefined)
        expect(freshLogger.error).not.toHaveBeenCalled()
        expect(result).toEqual({
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'No access'
        })
      } finally {
        delete process.env.LOG_ERRORS
      }
    })
  })
  `}

  export const electronErrorExportsSnippet = {
    imports: `import {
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
import { ERROR_CODE, type ErrorCode } from './errors/errorCodes.js'`,
    handler:`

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
    `
  }