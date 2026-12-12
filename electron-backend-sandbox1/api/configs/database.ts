import fs from 'node:fs'
import path from 'node:path'
import { Sequelize } from 'sequelize'
import envConfig from './envConfig'
import logger from './logger'
import modelsDefinition from '../models/index.model'

const storage = envConfig.DatabasePath

if (storage !== ':memory:') {
  fs.mkdirSync(path.dirname(storage), { recursive: true })
}

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage,
  logging: false
})

const User = modelsDefinition.User(sequelize)
const Log = modelsDefinition.Log(sequelize)

function getNameDb(dbPath: string): string {
  if (dbPath === ':memory:') return ':memory:'
  return path.basename(dbPath)
}

async function startUp(syncDb: boolean = false, rewrite: boolean = false) {
  try {
    await sequelize.authenticate()
    await sequelize.query('PRAGMA foreign_keys = ON;')

    if (storage !== ':memory:') {
      await sequelize.query('PRAGMA journal_mode = WAL;')
    }

    const dbLabel = getNameDb(storage)
    const successMessage = `Database SQLite "${dbLabel}" initialized successfully!!`

    if (syncDb) {
      const shouldForce = envConfig.Status !== 'production' && rewrite
      await sequelize.sync({ force: shouldForce })
      logger.info(`Synced SQLite database "${dbLabel}" (force: ${shouldForce})`)
    }

    logger.info(successMessage)
  } catch (error) {
    logger.error(error)
    throw error
  }
}

const closeDatabase = async () => {
  await sequelize.close()
  logger.info('Database SQLite disconnected')
}

export {
  User,
  Log,
  sequelize,
  startUp,
  closeDatabase
}
