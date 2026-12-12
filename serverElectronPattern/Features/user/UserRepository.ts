import {db as DatabaseInstance} from '../../Configs/database.js';
import { BaseRepository } from '../../Shared/Repositories/BaseRepository.js';
import { CaseConverter } from '../../Shared/Utils/CaseConverter.js';
import { UserProps } from './User.js';
import { SqliteDb } from '../../Configs/dbConfigs/DatabaseClient.js';

import { Users } from '../../dbTypes/db.types.js';

export class UserRepository {
  private base: BaseRepository<UserProps, Omit<Users, 'created_at' | 'updated_at'>, Partial<Users>>;
  private db: SqliteDb;
  constructor(db: SqliteDb = DatabaseInstance) {
    this.base = new BaseRepository<UserProps, Omit<Users, 'created_at' | 'updated_at'>, Partial<Users>>('users', 'user_id', true);
    this.db = db;
  }
  async create(data: Omit<Users, 'created_at' | 'updated_at'>){
    const response = this.base.create(data);
    return response.results
  } 
  async update(id:string, data: Partial<Users>){
    const response =  this.base.update(id, data);
    return response.results
  }
  async delete(id:string){
    const response =  this.base.delete(id);
    return response.results
  } 
  async getById(id:string): Promise<UserProps | null> {
    const response = this.base.getById(id);
    return response.results as UserProps | null;
  }
  async getAll(): Promise<UserProps[]> {
    const sql = `SELECT * FROM users`
    const stmt = this.db.db.prepare(sql);
    const rows = stmt.all();
    return (rows && rows.length > 0) ? rows.map(r => CaseConverter.mapKeysToCamelCase(r) as UserProps) : [];

  }
  async findByEmail(email: string): Promise<UserProps | null> {
    const sql = ` SELECT * FROM users WHERE user_email = ? AND deleted_at IS NULL LIMIT 1 `
    const result = this.db.db.prepare(sql).get(email)
    return result ? CaseConverter.mapKeysToCamelCase(result) as UserProps : null;
  }
  async findByDocument(documentType: string, documentNumber: string, userCountry?: string): Promise<UserProps | null> {
    if (userCountry) {
      const sql = `SELECT * FROM users WHERE document_type = ? AND document_number = ? AND user_country = ? AND deleted_at IS NULL LIMIT 1`;
      const result = this.db.db.prepare(sql).get(documentType.trim().toUpperCase(), documentNumber.trim(), userCountry.trim().toUpperCase());
      return result ? CaseConverter.mapKeysToCamelCase(result) as UserProps : null;
    }
    const sql = `SELECT * FROM users WHERE document_type = ? AND document_number = ? AND deleted_at IS NULL LIMIT 1`;
    const result = this.db.db.prepare(sql).get(documentType.trim().toUpperCase(), documentNumber.trim());
    return result ? CaseConverter.mapKeysToCamelCase(result) as UserProps : null;
  }
  async checkUsers(): Promise<boolean> {
    const sql = `SELECT EXISTS(SELECT 1 FROM users)`;
    const exists = this.db.db.prepare(sql).pluck().get();
    return Boolean(exists);
  }
}
