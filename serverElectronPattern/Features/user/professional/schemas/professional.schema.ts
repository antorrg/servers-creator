import type { Schema } from "req-valid-express";

export const createProfessionalSchema: Schema = {
  userId: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  specialty: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  countryCode: {
    type: "string",
    default: "AR",
    sanitize: {
      trim: true
    }
  },
  jurisdiction: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  registrationType: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  registrationNumber: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  verifiedBy: {
    type: "string",
    default: "",
    sanitize: {
      trim: true
    }
  }
};

export const updateProfessionalSchema: Schema = {
  registrationId: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  specialty: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  countryCode: {
    type: "string",
    default: "AR",
    sanitize: {
      trim: true
    }
  },
  jurisdiction: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  registrationType: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  registrationNumber: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  verifiedBy: {
    type: "string",
    default: "",
    sanitize: {
      trim: true
    }
  }
};

export const getProfessionalByUserSchema: Schema = {
  userId: {
    type: "string",
  }
};
