
export const logger = `import pino, { type Logger as PinoLogger } from 'pino'
import envConfig from './envConfig.js'
import { fileTransport } from './logger/transports/fileTransport.js'
import { dbWritableStream } from './logger/transports/dbTransport.js'

let logger: PinoLogger

switch (envConfig.Status) {
case 'test':
  // Guardar logs de tests en archivos
  logger = pino({
    level: 'info',
    transport:{
      targets:[
        fileTransport({
          level: 'info',
          color: false,
          path: './logs/info/test-info.log'
        }),
        fileTransport({
          level: 'error',
          color: false,
          path: './logs/errors/test-error.log'
        })

      ],
      dedupe:true
    }
  })
  break

case 'development': // dev
  // Guardar logs en archivo
  logger = pino({
    level: 'info',
    transport:{
      targets:[
        fileTransport({
          level: 'info',
          color: false,
          path: './logs/info/app-info.log'
        }),
        fileTransport({
          level: 'error',
          color: false,
          path: './logs/errors/app-error.log'
        })

      ],
      dedupe:true
    }
  })
  break

case 'production':
  // Guardar logs en la base de datos usando Sequelize
  logger = pino(
    {
      level: 'info'
    },
    dbWritableStream() // stream personalizado
  )
  break

default:
  logger = pino()
}

export default logger
`