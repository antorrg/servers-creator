const DEFAULT_USER_IMG = 'https://www.gravatar.com/avatar/?d=mp'

      // Función helper para forzar strings (o lanzar error si es obligatorio)
      const getRequiredEnv = (key: string): string => {
        const value = process.env[key]
        if (!value) {
          throw new Error(`❌ ERROR: La variable de entorno ${key} es obligatoria y no está definida.`)
        }
        return value
      }

      // Función para valores opcionales con fallback
      const getStringEnv = (key: string, defaultValue: string = ''): string => {
        return process.env[key] || defaultValue
      }

      const envConfig = {
        // Next.js inyecta NODE_ENV automáticamente ('development' | 'production' | 'test')
        get Status() {
          return process.env.NODE_ENV || 'development'
        },

        // Entorno personalizado para distinguir suites (unit / e2e) con fallback a development
        get AppEnv(): string {
          return getStringEnv('APP_ENV', 'development')
        },

        // Imagen de perfil por defecto (silueta libre como fallback en dev/test)
        get UserImg(): string {
          return getStringEnv('USER_IMG', DEFAULT_USER_IMG)
        },

        // Se valida al leerla para que falle en runtime si falta sin romper builds ni unit tests sin DB
        get DatabaseUrl(): string {
          return dbGuard(getRequiredEnv('DATABASE_URL'))
        }
      } as const

      export default envConfig

    
    function dbGuard(url:string){
      const name = url.split('?')[0].split('/').slice(-1).join()
      if(process.env.NODE_ENV==='test' && !name.endsWith('_test')){
        throw new Error('Tests can only be run against a "*_test" database')
      }
      return url
    }
      