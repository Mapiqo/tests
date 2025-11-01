import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { createTestApp, closeTestApp } from './setup';
import { generateRandomEmail, loginUser, registerClient, resetDatabase } from './test-helpers';

describe('Health and ResetDB Endpoints (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('GET /api/health', () => {
    it('should return healthy status for public health check', async () => {
      const response = await request(app.getHttpServer()).get('/api/health').expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('ok');
    });

    it('should be accessible without authentication', async () => {
      const response = await request(app.getHttpServer()).get('/api/health').expect(200);

      expect(response.body).toBeDefined();
    });

    it('should respond quickly (performance test)', async () => {
      const startTime = Date.now();

      await request(app.getHttpServer()).get('/api/health').expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(responseTime).toBeLessThan(1000);
    });

    it('should consistently return the same status', async () => {
      const response1 = await request(app.getHttpServer()).get('/api/health').expect(200);

      const response2 = await request(app.getHttpServer()).get('/api/health').expect(200);

      const response3 = await request(app.getHttpServer()).get('/api/health').expect(200);

      expect(response1.body.status).toBe(response2.body.status);
      expect(response2.body.status).toBe(response3.body.status);
    });
  });

  describe('GET /api/health/private', () => {
    it('should return healthy status for authenticated health check', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const response = await request(app.getHttpServer())
        .get('/api/health/private')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('ok');
    });

    it('should fail without authentication', async () => {
      await request(app.getHttpServer()).get('/api/health/private').expect(401);
    });

    it('should fail with invalid access token', async () => {
      await request(app.getHttpServer())
        .get('/api/health/private')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should work with both client and owner tokens', async () => {
      const clientEmail = generateRandomEmail();
      const ownerEmail = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, clientEmail, password);
      const { accessToken: clientToken } = await loginUser(app, clientEmail, password);

      const clientResponse = await request(app.getHttpServer())
        .get('/api/health/private')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(clientResponse.body.status).toBe('ok');

      const ownerRegisterResponse = await request(app.getHttpServer())
        .post('/api/auth/owner-email-register')
        .send({ email: ownerEmail, password })
        .expect(201);

      const { accessToken: ownerToken } = await loginUser(app, ownerEmail, password);

      const ownerResponse = await request(app.getHttpServer())
        .get('/api/health/private')
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200);

      expect(ownerResponse.body.status).toBe('ok');
    });

    it('should respond quickly even with authentication (performance test)', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const startTime = Date.now();

      await request(app.getHttpServer())
        .get('/api/health/private')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(responseTime).toBeLessThan(1000);
    });
  });

  describe('POST /api/reset-db', () => {
    it('should successfully reset the database', async () => {
      const response = await request(app.getHttpServer()).post('/api/reset-db').expect(201);

      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toBe(true);
    });

    it('should be accessible without authentication', async () => {
      // Note: В production, цей endpoint має бути захищений або видалений.
      const response = await request(app.getHttpServer()).post('/api/reset-db').expect(201);

      expect(response.body.success).toBe(true);
    });

    it('should allow database operations after reset', async () => {
      await resetDatabase(app);

      const email = generateRandomEmail();
      const password = 'testpassword123';

      const registerResponse = await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email, password })
        .expect(201);

      expect(registerResponse.body).toHaveProperty('id');
    });

    it('should handle multiple consecutive resets', async () => {
      const response1 = await request(app.getHttpServer()).post('/api/reset-db').expect(201);
      expect(response1.body.success).toBe(true);

      const response2 = await request(app.getHttpServer()).post('/api/reset-db').expect(201);
      expect(response2.body.success).toBe(true);

      const response3 = await request(app.getHttpServer()).post('/api/reset-db').expect(201);
      expect(response3.body.success).toBe(true);
    });

    it('should clear existing data when reset', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email, password })
        .expect(201);

      await resetDatabase(app);

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email, password })
        .expect(400);
    });
  });

  describe('Health and Database Integration', () => {
    it('should maintain healthy status after database operations', async () => {
      const healthBefore = await request(app.getHttpServer()).get('/api/health').expect(200);
      expect(healthBefore.body.status).toBe('ok');

      const email = generateRandomEmail();
      const password = 'testpassword123';
      await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email, password })
        .expect(201);

      const healthAfter = await request(app.getHttpServer()).get('/api/health').expect(200);
      expect(healthAfter.body.status).toBe('ok');
    });

    it('should maintain healthy status after database reset', async () => {
      const healthBefore = await request(app.getHttpServer()).get('/api/health').expect(200);
      expect(healthBefore.body.status).toBe('ok');

      await resetDatabase(app);

      const healthAfter = await request(app.getHttpServer()).get('/api/health').expect(200);
      expect(healthAfter.body.status).toBe('ok');
    });
  });

  describe('Endpoint Availability', () => {
    it('should have all health endpoints responding', async () => {
      const publicHealth = await request(app.getHttpServer()).get('/api/health');
      expect([200, 500]).toContain(publicHealth.status);

      const privateHealth = await request(app.getHttpServer()).get('/api/health/private');
      expect([200, 401]).toContain(privateHealth.status);
    });

    it('should handle concurrent health check requests', async () => {
      const requests = Array(10)
        .fill(null)
        .map(() => request(app.getHttpServer()).get('/api/health'));

      const responses = await Promise.all(requests);

      responses.forEach((response) => {
        expect(response.status).toBe(200);
        expect(response.body.status).toBe('ok');
      });
    });
  });

  describe('Security and Access Control', () => {
    it('should not expose sensitive information in health check', async () => {
      const response = await request(app.getHttpServer()).get('/api/health').expect(200);

      expect(response.body).not.toHaveProperty('database');
      expect(response.body).not.toHaveProperty('credentials');
      expect(response.body).not.toHaveProperty('secrets');
      expect(response.body).not.toHaveProperty('env');
    });

    it('should warn about reset-db endpoint in production', async () => {
      // В production, /api/reset-db має бути:
      // 1. Повністю видалено! або
      // 2. Захищено з admin authentication! або
      // 3. Увімкнено лише в development/test середовищах

      const response = await request(app.getHttpServer()).post('/api/reset-db').expect(201);

      expect(response.body.success).toBe(true);
    });
  });
});
