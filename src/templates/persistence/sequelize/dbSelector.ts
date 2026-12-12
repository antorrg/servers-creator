import type { ProjectConfig } from "../../../types.js"
import { database1, database2, database1Sqlite, database2Sqlite } from './files/index.js'

export const dbSelector = (options: ProjectConfig) => {
    switch(options.selectedDb){
        case 'postgresql':
         return {
            db1: database1,
            db2: database2
         }
        case 'sqlite':
          return {
            db1: database1Sqlite,
            db2: database2Sqlite
          }
        default:
          throw new Error(`Database ${options.selectedDb} not implemented yet`)
    }
}
