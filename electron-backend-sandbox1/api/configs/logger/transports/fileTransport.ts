type FileTransportOptions= {
  level?: string
  color?: boolean
  path?: string
  ignore?: 'pid' | 'hostname' | 'pid,hostname' | 'hostname,pid'
  timeFormat?: false | 'SYS:standard'
  mkdir?: boolean
}

export function fileTransport({
  level = 'info',
  color = false,
  path = './logs/app.log',
  ignore = 'hostname',
  timeFormat = 'SYS:standard',
  mkdir = true
}: FileTransportOptions = {}) {
  return {
    target: 'pino-pretty',
    level,
    options: {
      colorize: color,
      destination: path,
      translateTime: timeFormat,
      ignore,
      mkdir
    }
  }
}