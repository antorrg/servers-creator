export interface SequelizeDialect {
  dbName: 'postgresql' | 'sqlite'
  deps: {
    deps: string
    devDeps: string
  }
  database: {
    db1: string
    db2: string
  }
  logModel: {
    subPath: string
    file: string
  }
  loggerServiceDb: {
    importType: string
    file: string
  }
}
