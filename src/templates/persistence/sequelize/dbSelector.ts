import type { ProjectConfig } from "../../../types.js"
import { sequelizePostgresDialect } from './dialects/postgresql.js'
import { sequelizeSqliteDialect } from './dialects/sqlite.js'
import type { SequelizeDialect } from './dialects/types.js'

export const getSequelizeDialect = (options: ProjectConfig): SequelizeDialect => {
  switch (options.selectedDb) {
    case 'postgresql':
      return sequelizePostgresDialect
    case 'sqlite':
      return sequelizeSqliteDialect
    default:
      throw new Error(`Database ${options.selectedDb} not implemented yet for Sequelize`)
  }
}

export const dbSelector = (options: ProjectConfig) => {
  return getSequelizeDialect(options).database
}
