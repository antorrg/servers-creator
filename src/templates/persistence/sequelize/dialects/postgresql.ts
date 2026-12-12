import { database1, database2 } from '../files/database.js'
import { logModel } from '../sequelizeModels/sequelizeModels.js'
import { seqDepSnippet } from '../snippets/seqDepsSnippet.js'
import { loggerServiceDbSequelize } from '../snippets/seqLoggerSnippet.js'
import type { SequelizeDialect } from './types.js'

export const sequelizePostgresDialect: SequelizeDialect = {
  dbName: 'postgresql',
  deps: seqDepSnippet,
  database: {
    db1: database1,
    db2: database2
  },
  logModel,
  loggerServiceDb: loggerServiceDbSequelize
}
