/**
 * database1 
 * database2
 * database1Sqlite
 * database2Sqlite
 */
export const database1 = `import envConfig from './envConfig.js'
import logger from './logger.js'
import { Sequelize } from 'sequelize'
import modelsDefinition from '../models/index.model.js'

const sequelize = new Sequelize(envConfig.DatabaseUrl, {
  logging:false,
  native:false
})


const User = modelsDefinition.User(sequelize)
const Log = modelsDefinition.Log(sequelize)`

export const database1Sqlite = `import fs from 'node:fs'
import path from 'node:path'
import { Sequelize } from 'sequelize'
import envConfig from './envConfig.js'
import logger from './logger.js'
import modelsDefinition from '../models/index.model.js'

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
const Log = modelsDefinition.Log(sequelize)`

export const database2 =`

function getNameDb(dbUri:string):string {
  return dbUri.split('/').slice(-1).join()
}

async function startUp(syncDb: boolean = false, rewrite: boolean = false) {
  try {
    await sequelize.authenticate()
    const successMessage =\`Database postgreSQL "\${getNameDb(envConfig.DatabaseUrl)}" initialized successfully!!\`
    console.log(successMessage)
    if (envConfig.Status !== 'production' && syncDb) {
      try {
        await sequelize.sync({ force: rewrite })
        const message = \`Synced database \${getNameDb(envConfig.DatabaseUrl)}: "force \${rewrite}"\`
        logger.info(message)
      } catch (error) {
        logger.error(error)
        //console.error(\`❗Error syncing database \${getNameDb(envConfig.DatabaseUrl)}\`, error)
        throw error
      }
    }
    logger.info(successMessage)
  } catch (error) {
    //console.error('❌ Error conecting database!', error)
    logger.error(error)
    throw error
  }
}
const closeDatabase = async() => {
  await sequelize.close()
  logger.info('🛑 Database disconnect')
}


export {
  User,`
export const database2Sqlite = `function getNameDb(dbPath: string): string {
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
    const successMessage = \`Database SQLite "\${dbLabel}" initialized successfully!!\`

    if (syncDb) {
      const shouldForce = envConfig.Status !== 'production' && rewrite
      await sequelize.sync({ force: shouldForce })
      logger.info(\`Synced SQLite database "\${dbLabel}" (force: \${shouldForce})\`)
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
  User,`