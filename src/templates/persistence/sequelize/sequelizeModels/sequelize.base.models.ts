import type { ProjectConfig } from "../../../../types.js"
import { getSequelizeDialect } from "../dbSelector.js"
import * as m from './sequelizeModels.js'

export const sequelizeBaseModels = (options: ProjectConfig) => {
  const { logModel } = getSequelizeDialect(options)
  const session = { path: `/${options.sourceFolderName}/models/${m.sessionModel.subPath}`, file: m.sessionModel.file }
  const models = [
    { path: `/${options.sourceFolderName}/models/${m.userModel.subPath}`, file: m.userModel.file },
    { path: `/${options.sourceFolderName}/models/${logModel.subPath}`, file: logModel.file }
  ]
  if (options.selectedAuth.endsWith('-session')) {
    models.push(session)
  }
  return models
}
