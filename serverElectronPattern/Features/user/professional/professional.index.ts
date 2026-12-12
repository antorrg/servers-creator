import { NodeValidator } from 'req-valid-express';
import * as sch from './schemas/professional.schema.js';
import { professionalService } from '../../../Shared/dependencies.js';
import { UuidHandler } from '../../../Shared/Utils/UuidHandler.js';

export default {
  createRegistration: async (data: unknown) => {
    const valid = NodeValidator.validateBody(data, sch.createProfessionalSchema);
    return await professionalService.createRegistration({
      userId: valid.userId,
      specialty: valid.specialty,
      countryCode: valid.countryCode,
      jurisdiction: valid.jurisdiction,
      registrationType: valid.registrationType,
      registrationNumber: valid.registrationNumber,
      verifiedBy: valid.verifiedBy || null,
    });
  },
  getByUserId: async (data: unknown) => {
    const validId = NodeValidator.paramId(data, 'userId', UuidHandler.regexUuid);
    return await professionalService.getByUserId(validId);
  },
  updateRegistration: async (data: unknown) => {
    const valid = NodeValidator.validateBody(data, sch.updateProfessionalSchema);
    const validId = NodeValidator.paramId({ registrationId: valid.registrationId }, 'registrationId', UuidHandler.regexUuid);
    return await professionalService.updateRegistration(validId, {
      specialty: valid.specialty,
      countryCode: valid.countryCode,
      jurisdiction: valid.jurisdiction,
      registrationType: valid.registrationType,
      registrationNumber: valid.registrationNumber,
      verifiedBy: valid.verifiedBy || null,
    });
  },
  deleteRegistration: async (registrationId: string) => {
    const validId = NodeValidator.paramId({ registrationId }, 'registrationId', UuidHandler.regexUuid);
    return await professionalService.deleteRegistration(validId);
  },
};
