import { throwError } from '../../Configs/Errors/ErrorHandler.js';
import { ErrorCode } from '../../Configs/Errors/errorCode.js';
import { SessionRepository } from './SessionRepository.js';
import { UserService } from '../user/UserService.js';
import { Session, SessionData } from '../../Shared/Auth/Session.js';

export class AuthService {
  private activeSessionId: string | null = null;

  constructor(
    private sessionRepository: SessionRepository,
    private userService: UserService
  ) {}

  /**
   * Chequea la existencia de usuarios
   */
  async checkUsers(){
    return await this.userService.checkUsers()
  }
  /**
   * Crea un nuevo usuario inicial
   */
  async createInitalOwner (userData: {
    userCountry?: string;
    documentType?: string;
    documentNumber: string;
    email?: string | null;
    username: string;
  }){
    return await this.userService.createInitalOwner(userData)
  }

  /**
   * Autentica al usuario usando credenciales y genera una sesión stateful.
   */
  async login(data: { documentType: string; documentNumber: string; password: string }, rolling: boolean = true) {
    const user = await this.userService.authenticate(data.documentType, data.documentNumber, data.password);
    if (!user) throwError('Invalid credentials', ErrorCode.ACCESS_DENIED);
    const sessionData: SessionData = {
      userId: user!.userId,
      userName: user!.userName || user!.nickname || (user!.userEmail ? user!.userEmail.split('@')[0] : `${user!.documentType} ${user!.documentNumber}`),
      role: user!.role
    };

    const session = Session.createSession(sessionData, rolling);
    
    const saved = this.sessionRepository.saveSession(session);
    if (!saved) throwError('Could not save session', ErrorCode.INTERNAL_ERROR);

    this.activeSessionId = session.id;

    return {
      user: user,
      session: session.toClient()
    };
  }

  /**
   * Verifica la sesión entrante, renueva expiración si es rolling y devuelve datos de la sesión.
   * Opcionalmente valida si el usuario cumple con el rol requerido.
   */
  async verifyService(sessionId: string, requiredRole?: string) {
    const session = this.sessionRepository.findSession(sessionId);
    if (!session) throwError('Session not found', ErrorCode.SESSION_INVALID);

    const isValid = session!.verify();
    
    if (!isValid) {
      if (this.activeSessionId === sessionId) {
        this.activeSessionId = null;
      }
      this.sessionRepository.deleteSession(sessionId);
      throwError('Session expired', ErrorCode.SESSION_EXPIRED);
    }

    if (requiredRole && !session!.hasAccess(requiredRole)) {
      throwError('Insufficient permissions', ErrorCode.ACCESS_DENIED);
    }

    // Si verify extendió el tiempo (por ser rolling), actualizamos DB/Caché
    this.sessionRepository.updateSession(session!);
    this.activeSessionId = sessionId;

    return session!.toClient();
  }

  /**
   * Cierra sesión destruyendo e invalidando el sessionId explícitamente.
   */
  async logout(sessionId: string) {
    const session = this.sessionRepository.findSession(sessionId);
    if (session) {
      session.destroy();
      this.sessionRepository.deleteSession(sessionId);
    }
    if (this.activeSessionId === sessionId) {
      this.activeSessionId = null;
    }
    return true;
  }

  /**
   * Obtiene los datos de la sesión activa actual (si existe y es válida).
   */
  getActiveSession() {
    if (!this.activeSessionId) return null;

    const session = this.sessionRepository.findSession(this.activeSessionId);
    if (!session) {
      this.activeSessionId = null;
      return null;
    }

    const isValid = session.verify();
    if (!isValid) {
      this.sessionRepository.deleteSession(this.activeSessionId);
      this.activeSessionId = null;
      return null;
    }

    return session.toClient();
  }
}

