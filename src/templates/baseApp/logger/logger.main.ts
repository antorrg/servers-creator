import type { ProjectConfig } from "../../../types.js"
import * as dep from './files/index.js'
import { ormInjectorLog } from "./ormInjector.js"
import { controllerInjectorSnippets } from "./controllerInjectorSnippets.js"

export const loggerTs = (options:ProjectConfig)=>{
  const serviceDb = ormInjectorLog(options)
  const controllerLog = controllerInjectorSnippets(options)

   const results = [

                {
                //# Crear archivo de manejo de errores de Express
                path: `/${options.sourceFolderName}/configs/logger.ts`,
                file: options.selectedOrm === 'none'
                        ? dep.loggerStandAlone
                        : options.selectedServer === 'electron'
                          ? dep.loggerElectron
                          : dep.logger
                },
                {

                path: `/${options.sourceFolderName}/configs/logger/transports/fileTransport.ts`,
                file: dep.fileTransport

                },
                ]
                const dbDependencies = [
                {

                path: `/${options.sourceFolderName}/configs/logger/Logger.interfaces.ts`,
                file: `import type { LogLevel } from ${serviceDb.importType}
${dep.loggerInterface}
                `
                },
                {
                path:`/${options.sourceFolderName}/configs/logger/LoggerServiceDb.ts`,
                file:`${serviceDb.file}`
                },
                {
                path: `/${options.sourceFolderName}/configs/logger/transports/dbTransport.ts`,
                file: dep.dbTransport
                }
                                        
]
const controller = {
                path:`/${options.sourceFolderName}/configs/logger/${controllerLog.subPath}`,
                file: `${controllerLog.file}`
                        }
if (options.selectedOrm !== 'none') {
  if (options.selectedServer === 'express' || options.selectedServer === 'fastify') {
    results.push(controller)
  }
  dbDependencies.map(dep => results.push(dep))
}
return results
}

