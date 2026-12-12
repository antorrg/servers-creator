import { db as DatabaseInstance } from '../../../Configs/database.js';
import { BaseRepository } from '../../../Shared/Repositories/BaseRepository.js';
import { CaseConverter } from '../../../Shared/Utils/CaseConverter.js';
import { ProfessionalProps } from './Professional.js';
import { SqliteDb } from '../../../Configs/dbConfigs/DatabaseClient.js';
import { ProfessionalRegistrations } from '../../../dbTypes/db.types.js';
import { professionals } from '../../../Schema/schema.js';

export class ProfessionalRepository {
  private base: BaseRepository<
    ProfessionalProps,
    Omit<ProfessionalRegistrations, 'created_at' | 'updated_at'>,
    Partial<ProfessionalRegistrations>
  >;
  private db: SqliteDb;

  constructor(db: SqliteDb = DatabaseInstance) {
    this.base = new BaseRepository<
      ProfessionalProps,
      Omit<ProfessionalRegistrations, 'created_at' | 'updated_at'>,
      Partial<ProfessionalRegistrations>
    >('professional_registrations', 'registration_id', true);
    this.db = db;
    if (this.db?.db?.open) {
      this.db.db.exec(professionals.sql);
    }
  }

  async create(data: Omit<ProfessionalRegistrations, 'created_at' | 'updated_at'>) {
    const response = this.base.create(data);
    return response.results;
  }

  async update(id: string, data: Partial<ProfessionalRegistrations>) {
    const response = this.base.update(id, data);
    return response.results;
  }

  async delete(id: string) {
    const response = this.base.delete(id);
    return response.results;
  }

  async getById(id: string): Promise<ProfessionalProps | null> {
    const response = this.base.getById(id);
    return response.results as ProfessionalProps | null;
  }

  async getByUserId(userId: string): Promise<ProfessionalProps[]> {
    const sql = `SELECT * FROM professional_registrations WHERE user_id = ? AND deleted_at IS NULL ORDER BY created_at ASC`;
    const rows = this.db.db.prepare(sql).all(userId);
    return rows && rows.length > 0
      ? rows.map((r: unknown) => CaseConverter.mapKeysToCamelCase(r) as ProfessionalProps)
      : [];
  }

  async getAll(): Promise<ProfessionalProps[]> {
    const sql = `SELECT * FROM professional_registrations WHERE deleted_at IS NULL`;
    const rows = this.db.db.prepare(sql).all();
    return rows && rows.length > 0
      ? rows.map((r: unknown) => CaseConverter.mapKeysToCamelCase(r) as ProfessionalProps)
      : [];
  }

  async findByUniqueRegistration(
    countryCode: string,
    jurisdiction: string,
    registrationType: string,
    registrationNumber: string
  ): Promise<ProfessionalProps | null> {
    const sql = `
      SELECT * FROM professional_registrations
      WHERE country_code = ? AND jurisdiction = ? AND registration_type = ? AND registration_number = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    const result = this.db.db
      .prepare(sql)
      .get(
        countryCode.trim().toUpperCase(),
        jurisdiction.trim().toUpperCase(),
        registrationType.trim().toUpperCase(),
        registrationNumber.trim()
      );
    return result ? (CaseConverter.mapKeysToCamelCase(result) as ProfessionalProps) : null;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const sql = `UPDATE professional_registrations SET deleted_at = CURRENT_TIMESTAMP WHERE user_id = ? AND deleted_at IS NULL`;
    this.db.db.prepare(sql).run(userId);
  }
}
