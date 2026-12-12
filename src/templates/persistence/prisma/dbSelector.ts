import type { ProjectConfig } from "../../../types.js"
import { database, databaseSqlite } from './files/index.js'

export const dbSelector = (options: ProjectConfig) => {
    switch(options.selectedDb){
        case 'postgresql':
         return {
            db: database,
            dbName: 'postgresql'
         }
        case 'sqlite':
          return {
            db: databaseSqlite,
            dbName: 'sqlite'
          }
        default:
        throw new Error(`Database ${options.selectedDb} not implemented yet`)
    }
}
