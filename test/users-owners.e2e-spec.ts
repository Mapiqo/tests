import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { createTestApp, closeTestApp } from './setup';
import {
  generateRandomEmail,
  loginUser,
  registerClient,
  registerOwner,
  getClientMe,
  getOwnerMe,
} from './test-helpers';

describe('Users and Owners Endpoints (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('GET /api/clients/me', () => {
    it('should successfully get client user info with valid access token', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const response = await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('email');
      expect(response.body.email).toBe(email);
      expect(response.body).toHaveProperty('role');
      expect(response.body.role).toBe('CLIENT');
      expect(response.body).not.toHaveProperty('password');
    });

    it('should fail without access token', async () => {
      await request(app.getHttpServer()).get('/api/clients/me').expect(401);
    });

    it('should fail with invalid access token', async () => {
      await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should fail when owner tries to access client endpoint', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
    });

    it('should fail with malformed authorization header', async () => {
      await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', 'InvalidFormat')
        .expect(401);
    });

    it('should fail with expired access token', async () => {
      // Note: В real/production сценарії, має бути створений токен з терміном дії
      const expiredToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjF9.invalid';

      await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });

  describe('GET /api/owners/me', () => {
    it('should successfully get owner user info with valid access token', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const response = await request(app.getHttpServer())
        .get('/api/owners/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('email');
      expect(response.body.email).toBe(email);
      expect(response.body).toHaveProperty('role');
      expect(response.body.role).toBe('OWNER');
      expect(response.body).not.toHaveProperty('password');
    });

    it('should fail without access token', async () => {
      await request(app.getHttpServer()).get('/api/owners/me').expect(401);
    });

    it('should fail with invalid access token', async () => {
      await request(app.getHttpServer())
        .get('/api/owners/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should fail when client tries to access owner endpoint', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      await request(app.getHttpServer())
        .get('/api/owners/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403); 
    });

    it('should fail with malformed authorization header', async () => {
      await request(app.getHttpServer())
        .get('/api/owners/me')
        .set('Authorization', 'InvalidFormat')
        .expect(401);
    });
  });

  describe('User Roles and Permissions', () => {
    it('should verify client and owner have different roles', async () => {
      const clientEmail = generateRandomEmail();
      const ownerEmail = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, clientEmail, password);
      await registerOwner(app, ownerEmail, password);

      const clientLogin = await loginUser(app, clientEmail, password);
      const ownerLogin = await loginUser(app, ownerEmail, password);

      const clientInfo = await getClientMe(app, clientLogin.accessToken);
      expect(clientInfo.role).toBe('CLIENT');

      const ownerInfo = await getOwnerMe(app, ownerLogin.accessToken);
      expect(ownerInfo.role).toBe('OWNER');

      expect(clientInfo.id).not.toBe(ownerInfo.id);
    });

    it('should verify role-based access control works correctly', async () => {
      const clientEmail = generateRandomEmail();
      const ownerEmail = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, clientEmail, password);
      await registerOwner(app, ownerEmail, password);

      const clientLogin = await loginUser(app, clientEmail, password);
      const ownerLogin = await loginUser(app, ownerEmail, password);

      await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', `Bearer ${clientLogin.accessToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/owners/me')
        .set('Authorization', `Bearer ${ownerLogin.accessToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/owners/me')
        .set('Authorization', `Bearer ${clientLogin.accessToken}`)
        .expect(403);

      await request(app.getHttpServer())
        .get('/api/clients/me')
        .set('Authorization', `Bearer ${ownerLogin.accessToken}`)
        .expect(403);
    });
  });

  describe('User Data Integrity', () => {
    it('should not expose password in user response', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const response = await getClientMe(app, accessToken);

      expect(response).not.toHaveProperty('password');
      expect(response).not.toHaveProperty('hashedPassword');
    });

    it('should return consistent user data across requests', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const response1 = await getClientMe(app, accessToken);
      const response2 = await getClientMe(app, accessToken);

      expect(response1.id).toBe(response2.id);
      expect(response1.email).toBe(response2.email);
      expect(response1.role).toBe(response2.role);
    });
  });
});
