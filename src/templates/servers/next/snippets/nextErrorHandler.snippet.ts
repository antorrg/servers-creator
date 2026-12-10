export const nextErrorHandlerSnippet = {
  imports: `import { responder, type ActionError } from '../../shared/utils/responder.js'`,
  handler: `
// ==========================================
// Next.js Server Actions adapter
// ==========================================

export type ServerActionError = ActionError

function isNextInternalError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null || !('digest' in err)) {
    return false
  }

  const digest = (err as { digest?: unknown }).digest
  if (typeof digest !== 'string') {
    return false
  }

  return (
    digest.startsWith('NEXT_REDIRECT') ||
    digest.startsWith('NEXT_NOT_FOUND') ||
    digest.startsWith('NEXT_HTTP_ERROR_FALLBACK')
  )
}

export async function withErrorHandler<T>(
  fn: () => Promise<T>,
  context: string
): Promise<T | ActionError> {
  try {
    return await fn()
  } catch (err: unknown) {
    if (isNextInternalError(err)) {
      throw err
    }

    const appError = normalizeError(err)

    if (context && appError.contexts.at(-1) !== context) {
      appError.contexts.push(context)
    }

    if (loggerActive) logger.error(appError)

    const safeDetails = appError.details instanceof Error ? undefined : appError.details

    return responder(false, appError.code, appError.message, safeDetails)
  }
}
  `
}
export const nextErrorHandlerTestSnippet = {
  imports: `import { responder } from '../../shared/utils/responder.js'`,
  handler: `
 describe('Next.js Server Actions', () => {
    describe('withErrorHandler', () => {
      it('returns success result directly when function succeeds', async () => {
        const mockFn = async () => ({ id: '1', name: 'Test' })

        const result = await eh.withErrorHandler(mockFn, 'testAction')

        expect(result).toEqual({ id: '1', name: 'Test' })
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('works cleanly with responder(true, data)', async () => {
        const mockFn = async () => responder(true, { id: '1', name: 'Test' }, 'Created')

        const result = await eh.withErrorHandler(mockFn, 'createUserAction')

        expect(result).toEqual({
          ok: true,
          data: { id: '1', name: 'Test' },
          message: 'Created'
        })
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('handles AppError properly, appends context and uses logger.error', async () => {
        const error = new AppError('RESOURCE_NOT_FOUND')
        const result = await eh.withErrorHandler(async () => {
          throw error
        }, 'getUserAction')

        expect(logger.error).toHaveBeenCalledWith(error)
        expect(error.contexts).toEqual(['getUserAction'])
        expect(result).toEqual({
          ok: false,
          code: 'RESOURCE_NOT_FOUND',
          message: 'RESOURCE_NOT_FOUND'
        })
      })

      it('normalizes standard errors to UNEXPECTED_ERROR AppError and logs them', async () => {
        const standardError = new Error('Syntax error during parsing')
        const result = await eh.withErrorHandler(async () => {
          throw standardError
        }, 'parseAction')

        expect(logger.error).toHaveBeenCalledTimes(1)
        const loggedError = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
        expect(loggedError).toBeInstanceOf(AppError)
        expect(loggedError.code).toBe('UNEXPECTED_ERROR')
        expect(loggedError.cause).toBe(standardError)
        expect(loggedError.contexts).toEqual(['parseAction'])
        // el Error original queda en \`cause\` para logs, nunca en la respuesta al cliente
        expect(result).toEqual({
          ok: false,
          code: 'UNEXPECTED_ERROR',
          message: 'Syntax error during parsing'
        })
      })

      it('strips raw Error instances from details when coming from processError', async () => {
        const dbError = new Error('Unique constraint failed')
        const result = await eh.withErrorHandler(async () => {
          try {
            throw dbError
          } catch (err) {
            eh.processError(err, 'UserRepository')
          }
        }, 'registerUserAction')

        expect(logger.error).toHaveBeenCalledTimes(1)
        const loggedError = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
        expect(loggedError.contexts).toEqual(['UserRepository', 'registerUserAction'])
        expect(loggedError.cause).toBe(dbError)
        expect(result).toEqual({
          ok: false,
          code: 'UNEXPECTED_ERROR',
          message: 'Unique constraint failed'
        })
      })

      it('does not duplicate consecutive contexts', async () => {
        await eh.withErrorHandler(async () => {
          eh.throwError('INVALID_INPUT', {
            message: 'Bad input',
            contexts: ['updateProfileAction']
          })
        }, 'updateProfileAction')

        const loggedError = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
        expect(loggedError.contexts).toEqual(['updateProfileAction'])
      })

      it('normalizes string error code properly', async () => {
        const result = await eh.withErrorHandler(async () => {
          throw 'RESOURCE_NOT_FOUND'
        }, 'findAction')

        expect(result).toEqual({
          ok: false,
          code: 'RESOURCE_NOT_FOUND',
          message: 'RESOURCE_NOT_FOUND'
        })
      })

      it('normalizes object with code property without leaking the raw object', async () => {
        const result = await eh.withErrorHandler(async () => {
          throw { code: 'UNAUTHORIZED' }
        }, 'authAction')

        expect(result).toEqual({
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'UNAUTHORIZED'
        })
      })

      it('exposes only the explicit details field when the source object provides one', async () => {
        const result = await eh.withErrorHandler(async () => {
          throw { code: 'UNAUTHORIZED', message: 'Token expired', details: { reason: 'expired' } }
        }, 'authAction')

        expect(result).toEqual({
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'Token expired',
          details: { reason: 'expired' }
        })
      })

      it('rethrows Next.js NEXT_REDIRECT errors without logging', async () => {
        const redirectError = Object.assign(new Error('NEXT_REDIRECT'), {
          digest: 'NEXT_REDIRECT;replace;/dashboard;307;'
        })

        await expect(
          eh.withErrorHandler(async () => {
            throw redirectError
          }, 'loginAction')
        ).rejects.toBe(redirectError)
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('rethrows Next.js NEXT_HTTP_ERROR_FALLBACK / NEXT_NOT_FOUND errors without logging', async () => {
        const notFoundError = Object.assign(new Error('NEXT_HTTP_ERROR_FALLBACK'), {
          digest: 'NEXT_HTTP_ERROR_FALLBACK;404'
        })

        await expect(
          eh.withErrorHandler(async () => {
            throw notFoundError
          }, 'getItemAction')
        ).rejects.toBe(notFoundError)
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('skips logging when LOG_ERRORS is false', async () => {
        process.env.LOG_ERRORS = 'false'
        try {
          vi.resetModules()
          const freshEh = await import('./errorHandlers.js')
          const freshLogger = (await import('../logger.js')).default

          const result = await freshEh.withErrorHandler(async () => {
            freshEh.throwError('UNAUTHORIZED', 'No session')
          }, 'protectedAction')

          expect(freshLogger.error).not.toHaveBeenCalled()
          expect(result).toEqual({
            ok: false,
            code: 'UNAUTHORIZED',
            message: 'No session'
          })
        } finally {
          delete process.env.LOG_ERRORS
        }
      })
    })
  })

})
  `}

  export const nextErrorExportsSnippet = {
    imports: `import {
  type AppErrorOptions,
  type ServerActionError,
  AppError,
  throwError,
  processError,
  normalizeError,
  withErrorHandler
} from './errors/errorHandlers.js'
import { ERROR_CODE, type ErrorCode } from './errors/errorCodes.js'`,
    handler:`

export {
  AppError,
  normalizeError,
  throwError,
  processError,
  withErrorHandler,
  ERROR_CODE
}

export type {
  AppErrorOptions,
  ServerActionError,
  ErrorCode
}
    `
  }