import path from 'node:path'
import pino, { type Logger as PinoLogger } from 'pino'
import envConfig from './envConfig'
import { fileTransport } from './logger/transports/fileTransport'
import { dbWritableStream } from './logger/transports/dbTransport'

let logger: PinoLogger

switch (envConfig.Status) {
  case 'test':
    logger = pino({
      level: 'info',
      transport: {
        targets: [
          fileTransport({
            level: 'info',
            color: false,
            path: path.join(envConfig.LogsDir, 'info', 'test-info.log')
          }),
          fileTransport({
            level: 'error',
            color: false,
            path: path.join(envConfig.LogsDir, 'errors', 'test-error.log')
          })
        ],
        dedupe: true
      }
    })
    break

  case 'development':
    logger = pino({
      level: 'info',
      transport: {
        targets: [
          fileTransport({
            level: 'info',
            color: false,
            path: path.join(envConfig.LogsDir, 'info', 'app-info.log')
          }),
          fileTransport({
            level: 'error',
            color: false,
            path: path.join(envConfig.LogsDir, 'errors', 'app-error.log')
          })
        ],
        dedupe: true
      }
    })
    break

  case 'production':
    logger = pino(
      {
        level: 'info'
      },
      dbWritableStream()
    )
    break

  default:
    logger = pino()
}

export default logger
