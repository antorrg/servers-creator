import { Professional, ProfessionalProps } from './Professional.js';
import { ProfessionalRepository } from './ProfessionalRepository.js';
import { throwError } from '../../../Configs/Errors/ErrorHandler.js';
import { ErrorCode } from '../../../Configs/Errors/errorCode.js';

type ProfessionalDataInput = Partial<ProfessionalProps> & {
  registration_id?: string;
  user_id?: string;
  country_code?: string;
  registration_type?: string;
  registration_number?: string;
  verified_at?: string | null;
  verified_by?: string | null;
  created_at?: string;
  updated_at?: string;
};

export interface ProfessionalRegistrationInput {
  registrationId?: string;
  specialty: string;
  countryCode?: string;
  jurisdiction: string;
  registrationType: string;
  registrationNumber: string;
}

export class ProfessionalService {
  constructor(private professionalRepository: ProfessionalRepository) {}

  private parser(data: ProfessionalDataInput): ProfessionalProps {
    return {
      registrationId: (data.registrationId || data.registration_id) as string,
      userId: (data.userId || data.user_id) as string,
      specialty: data.specialty as string,
      countryCode: (data.countryCode || data.country_code || 'AR') as string,
      jurisdiction: data.jurisdiction as string,
      registrationType: (data.registrationType || data.registration_type) as string,
      registrationNumber: (data.registrationNumber || data.registration_number) as string,
      verifiedAt: (data.verifiedAt ?? data.verified_at) || null,
      verifiedBy: (data.verifiedBy ?? data.verified_by) || null,
      createdAt: data.createdAt || data.created_at,
      updatedAt: data.updatedAt || data.updated_at,
    };
  }

  async getByUserId(userId: string) {
    const records = await this.professionalRepository.getByUserId(userId);
    return records.map(r => new Professional(this.parser(r)).toDTO());
  }

  async createRegistration(data: {
    userId: string;
    specialty: string;
    countryCode?: string;
    jurisdiction: string;
    registrationType: string;
    registrationNumber: string;
    verifiedBy?: string | null;
  }) {
    const country = (data.countryCode || 'AR').trim().toUpperCase();
    const jurisdiction = data.jurisdiction.trim().toUpperCase();
    const regType = data.registrationType.trim().toUpperCase();
    const regNumber = data.registrationNumber.trim();

    const existing = await this.professionalRepository.findByUniqueRegistration(
      country,
      jurisdiction,
      regType,
      regNumber
    );
    if (existing) {
      throwError('La matrícula profesional ya se encuentra registrada', ErrorCode.DATA_CONFLICT);
    }

    const entity = Professional.register({
      userId: data.userId,
      specialty: data.specialty,
      countryCode: country,
      jurisdiction,
      registrationType: regType,
      registrationNumber: regNumber,
      verifiedBy: data.verifiedBy ?? null,
      verifiedAt: new Date().toISOString(),
    });

    await this.professionalRepository.create(entity.toPersistence());
    return entity.toDTO();
  }

  async updateRegistration(
    registrationId: string,
    data: {
      specialty: string;
      countryCode?: string;
      jurisdiction: string;
      registrationType: string;
      registrationNumber: string;
      verifiedBy?: string | null;
    }
  ) {
    const record = await this.professionalRepository.getById(registrationId);
    if (!record) throwError('Matrícula profesional no encontrada', ErrorCode.NOT_FOUND);
    const parsed = this.parser(record!);

    const nextCountry = (data.countryCode || parsed.countryCode || 'AR').trim().toUpperCase();
    const nextJurisdiction = data.jurisdiction.trim().toUpperCase();
    const nextRegType = data.registrationType.trim().toUpperCase();
    const nextRegNumber = data.registrationNumber.trim();

    if (
      nextCountry !== parsed.countryCode ||
      nextJurisdiction !== parsed.jurisdiction ||
      nextRegType !== parsed.registrationType ||
      nextRegNumber !== parsed.registrationNumber
    ) {
      const existing = await this.professionalRepository.findByUniqueRegistration(
        nextCountry,
        nextJurisdiction,
        nextRegType,
        nextRegNumber
      );
      if (existing && (existing.registrationId || (existing as ProfessionalDataInput).registration_id) !== registrationId) {
        throwError('La matrícula profesional ya se encuentra registrada', ErrorCode.DATA_CONFLICT);
      }
    }

    const entity = new Professional(parsed);
    entity.updateRegistration({
      specialty: data.specialty,
      countryCode: nextCountry,
      jurisdiction: nextJurisdiction,
      registrationType: nextRegType,
      registrationNumber: nextRegNumber,
      verifiedBy: data.verifiedBy ?? parsed.verifiedBy,
      verifiedAt: new Date().toISOString(),
    });

    await this.professionalRepository.update(registrationId, entity.toPersistence());
    return entity.toDTO();
  }

  async deleteRegistration(registrationId: string) {
    const record = await this.professionalRepository.getById(registrationId);
    if (!record) throwError('Matrícula profesional no encontrada', ErrorCode.NOT_FOUND);
    await this.professionalRepository.delete(registrationId);
  }

  async deleteAllByUser(userId: string) {
    await this.professionalRepository.deleteByUserId(userId);
  }

  /**
   * Sincroniza la lista completa de matrículas de un usuario profesional:
   * - Elimina las que ya no están en la lista.
   * - Actualiza las que ya tienen registrationId.
   * - Crea las nuevas (sin registrationId).
   * En todas las creaciones/actualizaciones asigna verifiedBy y verifiedAt actual.
   */
  async syncUserRegistrations(
    userId: string,
    registrations: ProfessionalRegistrationInput[],
    verifiedBy?: string | null
  ) {
    const current = await this.professionalRepository.getByUserId(userId);
    const currentIds = new Set(current.map(r => (r.registrationId || (r as ProfessionalDataInput).registration_id) as string));

    const validInputs = (registrations || []).filter(
      r => r && r.specialty?.trim() && r.jurisdiction?.trim() && r.registrationType?.trim() && r.registrationNumber?.trim()
    );

    const incomingIds = new Set(
      validInputs.filter(r => r.registrationId).map(r => r.registrationId as string)
    );

    // 1. Eliminar matrículas removidas
    for (const oldId of currentIds) {
      if (!incomingIds.has(oldId)) {
        await this.professionalRepository.delete(oldId);
      }
    }

    // 2. Crear o actualizar matrículas vigentes
    const resultDTOs = [];
    for (const item of validInputs) {
      if (item.registrationId && currentIds.has(item.registrationId)) {
        const updated = await this.updateRegistration(item.registrationId, {
          specialty: item.specialty,
          countryCode: item.countryCode || 'AR',
          jurisdiction: item.jurisdiction,
          registrationType: item.registrationType,
          registrationNumber: item.registrationNumber,
          verifiedBy: verifiedBy ?? null,
        });
        resultDTOs.push(updated);
      } else {
        const created = await this.createRegistration({
          userId,
          specialty: item.specialty,
          countryCode: item.countryCode || 'AR',
          jurisdiction: item.jurisdiction,
          registrationType: item.registrationType,
          registrationNumber: item.registrationNumber,
          verifiedBy: verifiedBy ?? null,
        });
        resultDTOs.push(created);
      }
    }

    return resultDTOs;
  }
}
