import type { Schema } from "req-valid-express";


export const updateProfileSchema: Schema = {
  userId:{
    type:"string",
  },
  email: {
    type: "string",
    default: "",
    sanitize: {
      trim: true
    }
  },
  name: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  nickname: {
    type: "string",
    default: "user",
    sanitize: {
      trim: true
    }
  }
};
export const createUserSchema: Schema = {
  userCountry: {
    type: "string",
    default: "AR",
    sanitize: {
      trim: true
    }
  },
  documentType: {
    type: "string",
    default: "DNI",
    sanitize: {
      trim: true
    }
  },
  documentNumber: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  userEmail: {
    type: "string",
    default: "",
    sanitize: {
      trim: true
    }
  },
  userName: {
    type: "string",
    default: "No name",
    sanitize: {
      trim: true
    }
  },
  nickname: {
    type: "string",
    default: "",
    sanitize: {
      trim: true
    }
  },
  password: {
    type: "string",
    sanitize: {
      trim: true
    }
  },
  role: {
    type: "string",
    default: 'SECRETARIO',
    sanitize: {
      trim: true
    }
  },
};
export const changeStatusSchema: Schema = {
  userId:{
    type:"string",
  },
  enabled: {
    type: "boolean",
    default: true
  },
  role: {
    type:"string",
  },
  userCountry: {
    type: "string",
    default: "AR",
    sanitize: {
      trim: true
    }
  },
  documentType: {
    type: "string",
    default: "DNI",
    sanitize: {
      trim: true
    }
  },
  documentNumber: {
    type: "string",
    default: "",
    sanitize: {
      trim: true
    }
  },
};
export const changePasswordSchema  : Schema = {
  userId:{
    type:"string",
  },
  password: {
    type:"string",
  },
    newPassword: {
    type:"string",
  },
};
export const getUserByIdSchema  : Schema = {
  userId:{
    type:"string",
  },
};

