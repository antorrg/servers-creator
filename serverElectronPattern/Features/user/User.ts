import { UuidHandler } from "../../Shared/Utils/UuidHandler.js";
import { UserApplications } from "./applications/UserApplictions.js";
import { BooleanConverter } from "../../Shared/Utils/BooleanConverter.js";

export interface UserProps {
  userId: string;
  userEmail: string | null;
  password?: string;
  role: string;
  userName: string | null;
  nickname: string | null;
  userCountry: string;
  documentType: string;
  documentNumber: string;
  enabled: boolean | number;
  createdAt?: string;
  updatedAt?: string;
}

export type UserCreate = {
  userEmail?: string | null;
  userName?: string | null;
  nickname?: string | null;
  password?: string;
  userCountry?: string;
  documentType?: string;
  documentNumber: string;
  role: string;
};

export type UserUpdate = {
  userEmail?: string | null;
  userName: string | null;
  nickname: string | null;
};

export type UserStatusUpdate = {
  enabled: boolean;
  role: string;
  userCountry?: string;
  documentType?: string;
  documentNumber?: string;
};

export class User {
    protected readonly userId: string
    protected userEmail: string | null
    protected password?: string
    protected role: string
    protected userName: string | null
    protected nickname: string | null
    protected userCountry: string 
    protected documentType: string
    protected documentNumber: string
    protected enabled: boolean 
    public readonly createdAt?: string
    public readonly updatedAt?: string

  constructor({ 
    userId, 
    userEmail, 
    password, 
    role, 
    userName, 
    nickname,
    userCountry,
    documentType,
    documentNumber,
    enabled, 
    createdAt, 
    updatedAt 
  }: UserProps) {
    this.userId = UserApplications.Id(userId)
    this.userEmail = userEmail && userEmail.trim() !== '' ? UserApplications.Email(userEmail) : null
    this.password = password ? User.validatePasswordHash(password) : undefined
    this.role = UserApplications.Role(role)
    this.userName = userName && userName.trim() !== '' ? User.validateName(userName) : null
    this.nickname = nickname && nickname.trim() !== '' ? User.validateNickname(nickname) : null
    this.userCountry = UserApplications.UserCountry(userCountry)
    this.documentType = UserApplications.DocumentType(documentType)
    this.documentNumber = UserApplications.DocumentNumber(documentNumber)
    this.enabled = typeof enabled === 'number' ? BooleanConverter.intToBool(enabled) : User.validateEnabled(enabled as boolean)
    this.createdAt = createdAt
    this.updatedAt = updatedAt
  }
  static validatePasswordHash(prop:string):string{
    if(typeof prop !== 'string' || prop.length < 20) throw new Error('Invalid password hash')
        return prop
  }
  static validateName(prop:string):string{
       if(typeof prop !== 'string'|| prop.length < 5) throw new Error('Invalid userName')
        return prop
  }
  static validateNickname(prop:string):string{
       if(typeof prop !== 'string') throw new Error('Invalid nickname')
        return prop
  }
  static validateEnabled(prop:boolean):boolean{
       if(typeof prop !== 'boolean') throw new Error('Invalid enabled')
        return prop
  }
  static register({userEmail, userName, nickname, password, userCountry, documentType, documentNumber, role}:UserCreate){
   if(!documentNumber || !password || !role) throw new Error('Missing parameters')
   const cleanEmail = userEmail && userEmail.trim() !== '' ? userEmail.trim() : null;
   const cleanName = userName && userName.trim() !== '' ? userName.trim() : 'No name';
   const cleanNickname = nickname && nickname.trim() !== ''
     ? nickname.trim()
     : (cleanEmail ? cleanEmail.split('@')[0] : `${documentType ?? 'DNI'}-${documentNumber}`);
   return new User({
        userId: UuidHandler.idCreator(),
        userEmail: cleanEmail,
        password: password,
        userName: cleanName,
        nickname: cleanNickname,
        userCountry: userCountry || 'AR',
        documentType: documentType || 'DNI',
        documentNumber: documentNumber,
        role: role,
        enabled: true
    })
  }

 changePassword(hashedPassword: string) {
    this.password = User.validatePasswordHash(hashedPassword);
  }

changeStatus(data: UserStatusUpdate) {
    this.enabled = User.validateEnabled(data.enabled)
    this.role = UserApplications.Role(data.role)
    if (data.userCountry) {
      this.userCountry = UserApplications.UserCountry(data.userCountry)
    }
    if (data.documentType) {
      this.documentType = UserApplications.DocumentType(data.documentType)
    }
    if (data.documentNumber) {
      this.documentNumber = UserApplications.DocumentNumber(data.documentNumber)
    }
  }

updateProfile(user: UserUpdate){ 
        this.userEmail = user.userEmail && user.userEmail.trim() !== '' ? UserApplications.Email(user.userEmail) : null
        this.userName = user.userName && user.userName.trim() !== '' ? User.validateName(user.userName) : null
        this.nickname = user.nickname && user.nickname.trim() !== '' ? User.validateNickname(user.nickname) : null
  }


  // Mapeos para Infraestructura (DB) y Cliente (DTO)
  toPersistence() {
    return {
      user_id: this.userId,
      user_country: this.userCountry,
      document_type: this.documentType,
      document_number: this.documentNumber,
      user_email: this.userEmail ?? null,
      password: this.password as string,
      role: this.role,
      user_name: this.userName ?? undefined,
      nickname: this.nickname ?? undefined,
      enabled: BooleanConverter.boolToInt(this.enabled) as unknown as boolean
    }
  }

  toDTO() {
    return {
      userId: this.userId,
      userCountry: this.userCountry,
      documentType: this.documentType,
      documentNumber: this.documentNumber,
      userEmail: this.userEmail,
      role: this.role,
      userName: this.userName,
      nickname: this.nickname,
      enabled: this.enabled,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    }
  }
}