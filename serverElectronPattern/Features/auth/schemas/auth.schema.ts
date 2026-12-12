import type { Schema } from "req-valid-express";

const authlogin: Schema = {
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
  password: {
    type: "string",
    sanitize: {
      trim: true
    }
  }
};

export default authlogin;
