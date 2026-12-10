export const dependencies = `import type { IExternalImageDeleteService } from './interfaces/base.interface.js'
import { UserRepository } from '../features/user/UserRepository.js'
import { UserService } from '../features/user/UserService.js'


export const mockImageDeleteService: IExternalImageDeleteService<string> = {
  deleteImage: async(_imageInfo: string) => await Promise.resolve('true')// eslint-disable-line @typescript-eslint/no-unused-vars -- Exception 002: see docs/explanation/typescript-eslint-exceptions.md
}

export const userRepository = new UserRepository()
export const userService = new UserService(userRepository, mockImageDeleteService.deleteImage)`