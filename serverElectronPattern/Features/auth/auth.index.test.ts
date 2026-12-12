import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { db, startUp, closeDatabase } from '../../Configs/database.js';
import { userService } from '../../Shared/dependencies.js';
import authIndex from './auth.index.js';

describe('auth.index integration tests', () => {
  beforeAll(async () => {
    await startUp(true);
    db.db.exec("PRAGMA foreign_keys = OFF; DELETE FROM logs; DELETE FROM sessions; DELETE FROM history_entry; DELETE FROM diagnosis; DELETE FROM treatment; DELETE FROM patient_relations; DELETE FROM patients; DELETE FROM professional_registrations; DELETE FROM users; PRAGMA foreign_keys = ON;");
  });

  beforeEach(() => {
    db.db.exec("DELETE FROM sessions WHERE user_id IN (SELECT user_id FROM users WHERE document_number IN ('11111111', '22222222'));");
    db.db.exec("DELETE FROM users WHERE document_number IN ('11111111', '22222222');");
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it('debería verificar que inicialmente no existen usuarios', async () => {
    const hasUsers = await authIndex.checkUsers();
    expect(hasUsers).toBe(false);
  });

  it('debería crear el usuario inicial (OWNER) y luego permitir checkUsers', async () => {
    const ownerData = {
      userCountry: 'AR',
      documentType: 'DNI',
      documentNumber: '11111111',
      email: 'owner@meraki.com',
      username: 'adminOwner'
    };

    const created = await authIndex.createInitialOwner(ownerData);
    expect(created).toBeDefined();
    expect(created.documentType).toBe('DNI');
    expect(created.documentNumber).toBe('11111111');
    expect(created.userEmail).toBe('owner@meraki.com');
    expect(created.role).toBe('PROPIETARIO');

    const hasUsersAfter = await authIndex.checkUsers();
    expect(hasUsersAfter).toBe(true);
  });

  it('debería hacer login correctamente, obtener la sesión y cerrar sesión (logout)', async () => {
    await userService.createUser({
      userCountry: 'AR',
      documentType: 'DNI',
      documentNumber: '22222222',
      userEmail: 'login@meraki.com',
      userName: 'loginUser',
      password: 'password123456',
      role: 'PROFESIONAL'
    });

    const loginResponse = await authIndex.login({
      documentType: 'DNI',
      documentNumber: '22222222',
      password: 'password123456'
    });

    expect(loginResponse).toBeDefined();
    expect(loginResponse.user.documentNumber).toBe('22222222');
    expect(loginResponse.user.userEmail).toBe('login@meraki.com');
    expect(loginResponse.session).toBeDefined();
    expect(loginResponse.session.sessionId).toBeDefined();

    const sessionId = loginResponse.session.sessionId;

    const sessionData = await authIndex.getSession(sessionId);
    expect(sessionData).toBeDefined();
    expect(sessionData.sessionId).toBe(sessionId);
    expect(sessionData.userName).toBe('loginUser');

    const logoutResult = await authIndex.logout(sessionId);
    expect(logoutResult).toBe(true);

    await expect(authIndex.getSession(sessionId)).rejects.toThrow();
  });

  it('debería fallar el login con credenciales inexistentes', async () => {
    await expect(
      authIndex.login({
        documentType: 'DNI',
        documentNumber: '99999999',
        password: 'somepassword'
      })
    ).rejects.toThrow();
  });
});
