import { User, UserProps, UserStatusUpdate, UserUpdate } from './User.js';
import { UserRepository } from './UserRepository.js';
import { ProfessionalRepository } from './professional/ProfessionalRepository.js';
import { ProfessionalService, ProfessionalRegistrationInput } from './professional/ProfessionalService.js';
import { Hasher } from '../../Shared/Utils/Hasher.js';
import { BooleanConverter } from '../../Shared/Utils/BooleanConverter.js';
import { throwError} from '../../Configs/Errors/ErrorHandler.js';
import { ErrorCode } from '../../Configs/Errors/errorCode.js';
import { InitialUser } from './InitialUser.js';


type UserDataInput = Partial<UserProps> & {
  user_id?: string;
  user_country?: string;
  document_type?: string;
  document_number?: string;
  user_email?: string | null;
  email?: string | null;
  user_name?: string | null;
  name?: string | null;
  created_at?: string;
  updated_at?: string;
};

export class UserService {

  constructor(
    private userRepository: UserRepository,
    private professionalService: ProfessionalService = new ProfessionalService(new ProfessionalRepository())
  ) {}
  private parser(data: UserDataInput, isPublic:boolean = false): UserProps {
    return {
      userId: (data.userId || data.user_id) as string,
      userCountry: (data.userCountry || data.user_country || 'AR') as string,
      documentType: (data.documentType || data.document_type || 'DNI') as string,
      documentNumber: (data.documentNumber || data.document_number) as string,
      userEmail: (data.userEmail ?? data.user_email ?? data.email) || null,
      password:  isPublic? '' : data.password,
      nickname: data.nickname || null,
      userName: (data.userName || data.user_name || data.name) || null,
      role: data.role as string,
      enabled: typeof data.enabled === 'boolean' ? data.enabled : BooleanConverter.intToBool((data.enabled as number) ?? 1),
      createdAt: data.createdAt || data.created_at,
      updatedAt: data.updatedAt || data.updated_at
    }
  }

  async checkUsers(){
    return await this.userRepository.checkUsers()
  }
  
  async createInitalOwner(userData:{
    userCountry?: string;
    documentType?: string;
    documentNumber: string;
    email?: string | null;
    username: string;
  }){
    const exists = await this.userRepository.checkUsers()
    if (exists === true ) { throwError('Owner already exists', ErrorCode.DATA_CONFLICT) }
    const docType = (userData.documentType || 'DNI').trim().toUpperCase();
    const docCountry = (userData.userCountry || 'AR').trim().toUpperCase();
    const docNumber = userData.documentNumber.trim();
    const newPassword = InitialUser.generatePassword(12)
    const emailLine = userData.email ? `email: ${userData.email}\n\n` : '';
    const userMsg = `Documento: ${docType} ${docNumber} (${docCountry})\n\n${emailLine}Nombre de usuario: ${userData.username}\n\nContrasena: ${newPassword}\n\nSu rol es 'PROPIETARIO'\n\n\nNo pierda este archivo, sin el no tendra\nacceso a la aplicacion.`
    const hashedNewPassword = await Hasher.hash(newPassword)
    const newInitialUser = User.register({
      userCountry: docCountry,
      documentType: docType,
      documentNumber: docNumber,
      userEmail: userData.email || null,
      password: hashedNewPassword,
      userName: userData.username,
      role: 'PROPIETARIO'
    });
    await this.userRepository.create(newInitialUser.toPersistence());
    await InitialUser.writePassword(userMsg, 'medicalApp-propietario')
    return newInitialUser.toDTO();
  }

  async createUser(userData: {
    userCountry?: string;
    documentType?: string;
    documentNumber: string;
    userEmail?: string | null;
    userName?: string | null;
    nickname?: string | null;
    password?: string;
    role?: string;
    registrations?: ProfessionalRegistrationInput[];
    verifiedBy?: string | null;
  }) {
      const country = (userData.userCountry || 'AR').trim().toUpperCase();
      const docType = (userData.documentType || 'DNI').trim().toUpperCase();
      const docNumber = userData.documentNumber.trim();

      const existingDoc = await this.userRepository.findByDocument(docType, docNumber, country);
      if (existingDoc) throwError('Document is already registered', ErrorCode.DATA_CONFLICT);

      if (userData.userEmail && userData.userEmail.trim() !== '') {
        const record = await this.userRepository.findByEmail(userData.userEmail.trim().toLowerCase());
        if (record) throwError('Email is already registered', ErrorCode.DATA_CONFLICT);
      }
      
      const hashedPassword = userData.password ? await Hasher.hash(userData.password) : undefined;
      
      const user = User.register({
        userCountry: country,
        documentType: docType,
        documentNumber: docNumber,
        userEmail: userData.userEmail || null,
        userName: userData.userName || 'No name',
        nickname: userData.nickname || null,
        password: hashedPassword,
        role: userData.role ? userData.role : 'SECRETARIO'
      });

      await this.userRepository.create(user.toPersistence());
      const dto = user.toDTO();

      let registrations: Awaited<ReturnType<ProfessionalService['syncUserRegistrations']>> = [];
      if (dto.role !== 'SECRETARIO' && userData.registrations && userData.registrations.length > 0) {
        registrations = await this.professionalService.syncUserRegistrations(
          dto.userId,
          userData.registrations,
          userData.verifiedBy ?? null
        );
      }

      return { ...dto, registrations };
  }

  async getAll() {
      const records = await this.userRepository.getAll();
      const results = await Promise.all(
        records!.map(async (r: UserProps) => {
          const parsed = this.parser(r, true);
          const registrations =
            parsed.role !== 'SECRETARIO'
              ? await this.professionalService.getByUserId(parsed.userId)
              : [];
          return { ...parsed, registrations };
        })
      );
      return results;
  }

  async getById(userId: string) {
      const record = await this.userRepository.getById(userId);
      
      if (!record) throwError('User not found', ErrorCode.NOT_FOUND);

      const user = new User(this.parser(record!));
      const dto = user.toDTO();
      const registrations =
        dto.role !== 'SECRETARIO'
          ? await this.professionalService.getByUserId(userId)
          : [];
      return { ...dto, registrations };
  }

  async updateStatusUser(
    userId: string,
    updateData: UserStatusUpdate & {
      registrations?: ProfessionalRegistrationInput[];
      verifiedBy?: string | null;
    }
  ) {
    const record = await this.userRepository.getById(userId);
    if (!record) throwError('User not found', ErrorCode.NOT_FOUND);
    const parsedRecord = this.parser(record!);

    if (parsedRecord.role === 'PROPIETARIO') {
      if (updateData.enabled === false || (updateData.role && updateData.role !== 'PROPIETARIO')) {
        throwError('No se puede deshabilitar ni cambiar el rol a un propietario', ErrorCode.FORBIDDEN);
      }
    }

    const nextCountry = (updateData.userCountry || parsedRecord.userCountry).trim().toUpperCase();
    const nextDocType = (updateData.documentType || parsedRecord.documentType).trim().toUpperCase();
    const nextDocNumber = (updateData.documentNumber || parsedRecord.documentNumber).trim();

    if (
      nextCountry !== parsedRecord.userCountry ||
      nextDocType !== parsedRecord.documentType ||
      nextDocNumber !== parsedRecord.documentNumber
    ) {
      const existingDoc = await this.userRepository.findByDocument(nextDocType, nextDocNumber, nextCountry);
      if (existingDoc && (existingDoc.userId || (existingDoc as UserDataInput).user_id) !== userId) {
        throwError('Document is already registered', ErrorCode.DATA_CONFLICT);
      }
    }

    const user = new User(parsedRecord);
    user.changeStatus(updateData);
    
    await this.userRepository.update(userId, user.toPersistence());
    const dto = user.toDTO();

    if (dto.role === 'SECRETARIO') {
      await this.professionalService.deleteAllByUser(userId);
      return { ...dto, registrations: [] };
    }

    const registrations =
      updateData.registrations !== undefined
        ? await this.professionalService.syncUserRegistrations(
            userId,
            updateData.registrations,
            updateData.verifiedBy ?? null
          )
        : await this.professionalService.getByUserId(userId);

    return { ...dto, registrations };
  }

  async updateProfile(userId: string, updateData: UserUpdate) {
    const record = await this.userRepository.getById(userId);
    if (!record) throwError('User not found', ErrorCode.NOT_FOUND);
    const parsedRecord = this.parser(record!);

    if (updateData.userEmail && updateData.userEmail.trim() !== '') {
      const cleanEmail = updateData.userEmail.trim().toLowerCase();
      if (cleanEmail !== parsedRecord.userEmail) {
        const existingEmail = await this.userRepository.findByEmail(cleanEmail);
        if (existingEmail && (existingEmail.userId || (existingEmail as UserDataInput).user_id) !== userId) {
          throwError('Email is already registered', ErrorCode.DATA_CONFLICT);
        }
      }
    }

    const user = new User(parsedRecord);
    user.updateProfile(updateData);
    
    await this.userRepository.update(userId, user.toPersistence());
    return user.toDTO();
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
      const record = await this.userRepository.getById(userId);
      if (!record) throwError('User not found', ErrorCode.NOT_FOUND);

      // Verificamos el password actual con Hasher
      const isMatch = await Hasher.compare(currentPassword, record!.password as string);
      if (!isMatch) throwError('Invalid current password', ErrorCode.ACCESS_DENIED);

      // Hasheamos el nuevo password
      const hashedNewPassword = await Hasher.hash(newPassword);

      // Aplicamos el cambio
      const user = new User(this.parser(record!));
      user.changePassword(hashedNewPassword);
      
      await this.userRepository.update(userId, user.toPersistence());
      return user.toDTO();
  }
  async deleteUser(userId:string){
      const record = await this.userRepository.getById(userId);
      if (!record) throwError('User not found', ErrorCode.NOT_FOUND);
      this.protectedUser(record!);
      await this.professionalService.deleteAllByUser(userId);
      await this.userRepository.delete(userId);
  }

  async authenticate(documentType: string, documentNumber: string, plainPassword: string) {
      const record = await this.userRepository.findByDocument(documentType, documentNumber);
      
      // Mensaje ambiguo intencional por seguridad (OWASP)
      if (!record) throwError('Invalid credentials', ErrorCode.ACCESS_DENIED);
      const parsedRecord = this.parser(record!);
      if (parsedRecord.enabled === false) {
        throwError('Usuario bloqueado', ErrorCode.CLIENT_STATE_INVALID);
      }

      const isMatch = await Hasher.compare(plainPassword, record!.password as string);
      if (!isMatch) throwError('Invalid credentials', ErrorCode.ACCESS_DENIED);

      const user = new User(parsedRecord);
      return user.toDTO();
  }

  protectedUser(record: UserProps): UserProps {
    if (record.role === 'PROPIETARIO') {
      throwError('No se puede editar a un propietario', ErrorCode.FORBIDDEN);
    }
    return record;
  }
}
