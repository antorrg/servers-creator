import { UuidHandler } from "../../../Shared/Utils/UuidHandler.js";
import { UserApplications } from "../applications/UserApplictions.js";

export interface ProfessionalProps {
  registrationId: string;
  userId: string;
  specialty: string;
  countryCode: string;
  jurisdiction: string;
  registrationType: string;
  registrationNumber: string;
  verifiedAt?: string | null;
  verifiedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export type ProfessionalCreate = {
  userId: string;
  specialty: string;
  countryCode?: string;
  jurisdiction: string;
  registrationType: string;
  registrationNumber: string;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
};

export type ProfessionalUpdate = {
  specialty: string;
  countryCode?: string;
  jurisdiction: string;
  registrationType: string;
  registrationNumber: string;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
};

export class Professional {
  protected readonly registrationId: string;
  protected readonly userId: string;
  protected specialty: string;
  protected countryCode: string;
  protected jurisdiction: string;
  protected registrationType: string;
  protected registrationNumber: string;
  protected verifiedAt: string | null;
  protected verifiedBy: string | null;
  public readonly createdAt?: string;
  public readonly updatedAt?: string;

  constructor({
    registrationId,
    userId,
    specialty,
    countryCode,
    jurisdiction,
    registrationType,
    registrationNumber,
    verifiedAt,
    verifiedBy,
    createdAt,
    updatedAt,
  }: ProfessionalProps) {
    this.registrationId = UserApplications.Id(registrationId);
    this.userId = UserApplications.Id(userId);
    this.specialty = UserApplications.Specialty(specialty);
    this.countryCode = UserApplications.UserCountry(countryCode || 'AR');
    this.jurisdiction = UserApplications.Jurisdiction(jurisdiction);
    this.registrationType = UserApplications.RegistrationType(registrationType);
    this.registrationNumber = UserApplications.RegistrationNumber(registrationNumber);
    this.verifiedBy = verifiedBy ? UserApplications.Id(verifiedBy) : null;
    this.verifiedAt = verifiedAt ?? null;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static register({
    userId,
    specialty,
    countryCode,
    jurisdiction,
    registrationType,
    registrationNumber,
    verifiedBy,
    verifiedAt,
  }: ProfessionalCreate) {
    if (!userId || !specialty || !jurisdiction || !registrationType || !registrationNumber) {
      throw new Error('Missing professional registration parameters');
    }
    return new Professional({
      registrationId: UuidHandler.idCreator(),
      userId,
      specialty,
      countryCode: countryCode || 'AR',
      jurisdiction,
      registrationType,
      registrationNumber,
      verifiedBy: verifiedBy ?? null,
      verifiedAt: verifiedAt ?? new Date().toISOString(),
    });
  }

  updateRegistration(data: ProfessionalUpdate) {
    this.specialty = UserApplications.Specialty(data.specialty);
    if (data.countryCode) {
      this.countryCode = UserApplications.UserCountry(data.countryCode);
    }
    this.jurisdiction = UserApplications.Jurisdiction(data.jurisdiction);
    this.registrationType = UserApplications.RegistrationType(data.registrationType);
    this.registrationNumber = UserApplications.RegistrationNumber(data.registrationNumber);
    if (data.verifiedBy) {
      this.verifiedBy = UserApplications.Id(data.verifiedBy);
    }
    this.verifiedAt = data.verifiedAt ?? new Date().toISOString();
  }

  toPersistence() {
    return {
      registration_id: this.registrationId,
      user_id: this.userId,
      specialty: this.specialty,
      country_code: this.countryCode,
      jurisdiction: this.jurisdiction,
      registration_type: this.registrationType,
      registration_number: this.registrationNumber,
      verified_at: this.verifiedAt,
      verified_by: this.verifiedBy,
    };
  }

  toDTO() {
    return {
      registrationId: this.registrationId,
      userId: this.userId,
      specialty: this.specialty,
      countryCode: this.countryCode,
      jurisdiction: this.jurisdiction,
      registrationType: this.registrationType,
      registrationNumber: this.registrationNumber,
      verifiedAt: this.verifiedAt,
      verifiedBy: this.verifiedBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
