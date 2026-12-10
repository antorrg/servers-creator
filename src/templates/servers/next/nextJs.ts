import type { ProjectConfig } from "../../../types.js"
import * as dep from './files/index.js'
import * as depSA from './files/standAlone/index.js'

export const nextJs = (options:ProjectConfig)=>{
 const files =[
{
  path:`/${options.sourceFolderName}/shared/utils/responder.ts`,
  file: `import type { ErrorCode } from '../../configs/errors/errorCodes.js'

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
  path:`/README.md`,
  file: dep.nextReadme(options)
}

]
const filesWithDb = [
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
            path:`/${options.sourceFolderName}/actions/user.actions.ts`,
            file: dep.userActions
        },
                {
            path:`/${options.sourceFolderName}/actions/log.actions.ts`,
            file: dep.logActions
        },
                {
            path:`/${options.sourceFolderName}/actions/user.actions.test.ts`,
            file: dep.userActionTest
        },
                {
            path:`/${options.sourceFolderName}/actions/log.actions.test.ts`,
            file: dep.logActionTest
        },

      ]
const filesStandAlone = [
        {
            path:`/${options.sourceFolderName}/features/user/user.routes.ts`,
            file: depSA.userRouter
        },
        {
            path:`/${options.sourceFolderName}/features/user/UserController.ts`,
            file: depSA.userController
        },
        {
            path:`/${options.sourceFolderName}/features/user/schemas.ts`,
            file: depSA.schemas
        },
        {
            path:`/${options.sourceFolderName}/features/user/user.interface.ts`,
            file: depSA.userInterfaces
        },
        {
            path:`/${options.sourceFolderName}/features/user/UserService.ts`,
            file: depSA.userService
        },
        {
            path:`/${options.sourceFolderName}/features/user/users.ts`,
            file: depSA.users
        }
]
    options.selectedOrm !== 'none'
        ? filesWithDb.map(obj => files.push(obj))
        : filesStandAlone.map(obj => files.push(obj))


return files 
}
