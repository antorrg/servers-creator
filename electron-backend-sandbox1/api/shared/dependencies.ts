import type { IExternalImageDeleteService } from './interfaces/base.interface'
import { UserRepository } from '../features/user/UserRepository'
import { UserService } from '../features/user/UserService'


export const mockImageDeleteService: IExternalImageDeleteService<string> = {
  deleteImage: async(_imageInfo: string) => await Promise.resolve('true')
}

export const userRepository = new UserRepository()
export const userService = new UserService(userRepository, mockImageDeleteService.deleteImage)