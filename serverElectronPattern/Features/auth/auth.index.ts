import authLogin from './schemas/auth.schema.js';
import { authService } from '../../Shared/dependencies.js';
import { NodeValidator } from 'req-valid-express';


export default {
  login : (data:{documentType?:string, documentNumber:string, password:string})=>{
    const verifiedData = NodeValidator.validateBody(data, authLogin)
    return authService.login(verifiedData)
  },
  getSession: (sessionId:string)=>{
    return authService.verifyService(sessionId, 'SECRETARIO')
  },
  logout: (sessionId: string)=>{
    return authService.logout(sessionId)
  },
  checkUsers: () => {
    return authService.checkUsers()
  },
  createInitialOwner: (data: {
    userCountry?: string;
    documentType?: string;
    documentNumber: string;
    email?: string | null;
    username: string;
  })=>{
    return authService.createInitalOwner(data)
  }
}