 import { ProjectConfig } from "../../../../../types.js"
 import * as m from './sequelizeModels.js'


export const sequelizeBaseModels = (options: ProjectConfig) => {
const session ={ path:`/${options.sourceFolderName}/models/${m.sessionModel.subPath}`, file: m.sessionModel.file}
const models = [{ path:`/${options.sourceFolderName}/models/${m.userModel.subPath}`, file: m.userModel.file},
                  {path:`/${options.sourceFolderName}/models/${m.logModel.subPath}`, file: m.logModel.file},
                ]
    if(options.selectedAuth.endsWith('-session')){
      models.push(session)
    }
    return models
}
