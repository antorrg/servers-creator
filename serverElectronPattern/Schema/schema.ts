import { Table } from '../Configs/dbConfigs/DatabaseClient.js';

export const users: Table = {
  name: 'users',
  sql: `CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    user_country TEXT NOT NULL DEFAULT 'AR',
    document_type TEXT NOT NULL DEFAULT 'DNI',
    document_number TEXT NOT NULL,
    user_email TEXT UNIQUE,
    password TEXT NOT NULL,
    nickname TEXT,
    user_name TEXT,
    role TEXT NOT NULL DEFAULT 'SECRETARIO',
    enabled BOOLEAN DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    UNIQUE (user_country, document_type, document_number)
  );`,
  deps: []
};
export const professionals: Table = {
  name: 'professional_registrations',
  sql: `CREATE TABLE IF NOT EXISTS professional_registrations (
    registration_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    specialty TEXT NOT NULL,
    country_code TEXT NOT NULL DEFAULT 'AR',
    jurisdiction TEXT NOT NULL,
    registration_type TEXT NOT NULL,
    registration_number TEXT NOT NULL,
    verified_at DATETIME,
    verified_by TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(user_id),
    UNIQUE (country_code, jurisdiction, registration_type, registration_number)
  );`,
  deps: ['users']
};
export const patients: Table = {
  name: 'patients',
  sql: `CREATE TABLE IF NOT EXISTS patients (
    patient_id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    first_name TEXT,
    last_name TEXT,
    type_doc TEXT,
    identity_code TEXT UNIQUE,
    birth_date TEXT NOT NULL,
    age INTEGER,
    phone TEXT,
    address TEXT,
    city TEXT,
    obra_social TEXT,
    escolaridad TEXT,
    is_patient BOOLEAN DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL
  );`,
  deps: []
};

export const patient_relations: Table = {
  name: 'patient_relations',
  sql: `CREATE TABLE IF NOT EXISTS patient_relations (
    relation_id TEXT PRIMARY KEY,
    guardian_id TEXT NOT NULL,
    dependent_id TEXT NOT NULL,
    relationship_type TEXT,
    is_primary_contact BOOLEAN DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(guardian_id) REFERENCES patients(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY(dependent_id) REFERENCES patients(patient_id) ON DELETE CASCADE ON UPDATE CASCADE
  );`,
  deps: ['patients']
};

export const history_entry: Table = {
  name: 'history_entry',
  sql: `CREATE TABLE IF NOT EXISTS history_entry (
    entry_id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    professional_id TEXT NOT NULL,
    visit_type TEXT,
    visit_date TEXT,
    reason TEXT,
    diagnosis_summary TEXT,
    observations TEXT,
    evolution TEXT,
    treatment_plan TEXT,
    recommendations TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY(patient_id) REFERENCES patients(patient_id) ON UPDATE CASCADE,
    FOREIGN KEY(professional_id) REFERENCES users(user_id) ON UPDATE CASCADE
  );`,
  deps: ['patients', 'users']
};

export const diagnosis: Table = {
  name: 'diagnosis',
  sql: `CREATE TABLE IF NOT EXISTS diagnosis (
    diagnosis_id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    title TEXT,
    description TEXT,
    start_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_date DATETIME,
    status TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY(patient_id) REFERENCES patients(patient_id) ON UPDATE CASCADE
  );`,
  deps: ['patients']
};

export const treatment: Table = {
  name: 'treatment',
  sql: `CREATE TABLE IF NOT EXISTS treatment (
    treatment_id TEXT PRIMARY KEY,
    entry_id TEXT NOT NULL,
    name TEXT,
    description TEXT,
    frequency TEXT,
    objective TEXT,
    start_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_date DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY(entry_id) REFERENCES history_entry(entry_id) ON UPDATE CASCADE
  );`,
  deps: ['history_entry']
};

export const sessions: Table = {
  name: 'sessions',
  sql: `CREATE TABLE IF NOT EXISTS sessions (
    session_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    username TEXT,
    role TEXT NOT NULL,
    created_at INTEGER, 
    expires_at INTEGER,
    rolling BOOLEAN DEFAULT 1,
    FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );`,
  deps: ['users']
};

export const log: Table = {
  name: 'logs',
  sql: `CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY,
    level_name TEXT NOT NULL,
    level_code INTEGER,
    message TEXT NOT NULL,
    type TEXT,
    status INTEGER,
    stack TEXT,
    contexts TEXT DEFAULT '[]',
    pid INTEGER NOT NULL,
    time INTEGER,
    hostname TEXT,
    keep BOOLEAN DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );`,
  deps: []
};

export const entry_diagnoses: Table = {
  name: 'entry_diagnoses',
  sql: `CREATE TABLE IF NOT EXISTS entry_diagnoses (
    entry_id TEXT NOT NULL,
    diagnosis_id TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (entry_id, diagnosis_id),
    FOREIGN KEY(entry_id) REFERENCES history_entry(entry_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY(diagnosis_id) REFERENCES diagnosis(diagnosis_id) ON DELETE CASCADE ON UPDATE CASCADE
  );`,
  deps: ['history_entry', 'diagnosis']
};

export const appointments: Table = {
  name: 'appointments',
  sql: `CREATE TABLE IF NOT EXISTS appointments (
    appointment_id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    professional_id TEXT NOT NULL,
    service TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING',
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    notes TEXT,
    created_by TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY(patient_id) REFERENCES patients(patient_id) ON UPDATE CASCADE,
    FOREIGN KEY(professional_id) REFERENCES users(user_id) ON UPDATE CASCADE,
    FOREIGN KEY(created_by) REFERENCES users(user_id) ON UPDATE CASCADE
  );`,
  deps: ['patients', 'users']
};

export const pdf_exports: Table = {
  name: 'pdf_exports',
  sql: `CREATE TABLE IF NOT EXISTS pdf_exports (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    relative_path TEXT NOT NULL,
    visit_ids TEXT NOT NULL,
    document_type TEXT DEFAULT 'medical-history',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(patient_id) REFERENCES patients(patient_id) ON UPDATE CASCADE,
    FOREIGN KEY(user_id) REFERENCES users(user_id) ON UPDATE CASCADE
  );`,
  deps: ['patients', 'users']
};