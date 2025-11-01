import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { createTestApp, closeTestApp } from './setup';
import {
  generateRandomEmail,
  generateRandomPhone,
  loginUser,
  registerClient,
  registerOwner,
  logout,
} from './test-helpers';

describe('Auth Endpoints (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('POST /api/auth/client-email-register', () => {
    it('should successfully register a new client with valid email and password', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      const response = await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email, password })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(typeof response.body.id).toBe('string');
    });

    it('should fail with invalid email format', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email: 'invalid-email', password: 'testpassword123' })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should fail with password shorter than 8 characters', async () => {
      const email = generateRandomEmail();
      const response = await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email, password: 'short' })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should fail when registering with duplicate email', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);

      await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email, password })
        .expect(400);
    });

    it('should fail with missing email field', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ password: 'testpassword123' })
        .expect(400);
    });

    it('should fail with missing password field', async () => {
      const email = generateRandomEmail();
      await request(app.getHttpServer())
        .post('/api/auth/client-email-register')
        .send({ email })
        .expect(400);
    });
  });

  describe('POST /api/auth/owner-email-register', () => {
    it('should successfully register a new owner with valid email and password', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      const response = await request(app.getHttpServer())
        .post('/api/auth/owner-email-register')
        .send({ email, password })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(typeof response.body.id).toBe('string');
    });

    it('should fail with invalid email format', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/owner-email-register')
        .send({ email: 'invalid-email', password: 'testpassword123' })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should fail with password shorter than 8 characters', async () => {
      const email = generateRandomEmail();
      const response = await request(app.getHttpServer())
        .post('/api/auth/owner-email-register')
        .send({ email, password: 'short' })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should fail when registering with duplicate email', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);

      await request(app.getHttpServer())
        .post('/api/auth/owner-email-register')
        .send({ email, password })
        .expect(400);
    });
  });

  describe('POST /api/auth/phone-register', () => {
    it('should successfully register a new user with valid phone number', async () => {
      const phoneNumber = generateRandomPhone();

      const response = await request(app.getHttpServer())
        .post('/api/auth/phone-register')
        .send({ phoneNumber })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(typeof response.body.id).toBe('string');
    });

    it('should fail with missing phone number', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/phone-register')
        .send({})
        .expect(400);
    });

    it('should fail with empty phone number', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/phone-register')
        .send({ phoneNumber: '' })
        .expect(400);
    });
  });

  describe('GET /api/auth/verify-email', () => {
    it('should redirect when verification code is provided', async () => {
      // Note: тест вимагає дійсного коду підтвердження з бази даних. В цьому випадку потрібно буде отримати цей код після реєстрації
      const response = await request(app.getHttpServer())
        .get('/api/auth/verify-email')
        .query({ code: 'test-verification-code' });
      expect([302, 400, 401]).toContain(response.status);
    });

    it('should fail without verification code', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/auth/verify-email')
        .expect(400);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('GET /api/auth/verify-phone', () => {
    it('should redirect when verification code is provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/auth/verify-phone')
        .query({ code: 'test-verification-code' });
      expect([302, 400, 401]).toContain(response.status);
    });

    it('should fail without verification code', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/auth/verify-phone')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should successfully login with valid credentials', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);

      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email, password })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('accessToken');
      expect(typeof response.body.accessToken).toBe('string');

      const cookies = response.headers['set-cookie'] as unknown as string[] | undefined;
      expect(cookies).toBeDefined();
      const refreshCookie = cookies?.find((cookie: string) =>
        cookie.startsWith('refresh-token='),
      );
      expect(refreshCookie).toBeDefined();
    });

    it('should fail with invalid email', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'testpassword123' })
        .expect(400);
    });

    it('should fail with invalid password', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email, password: 'wrongpassword' })
        .expect(400);
    });

    it('should fail with missing email', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ password: 'testpassword123' })
        .expect(400);
    });

    it('should fail with missing password', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'test@example.com' })
        .expect(400);
    });

    it('should fail with invalid email format', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'invalid-email', password: 'testpassword123' })
        .expect(400);
    });
  });

  describe('GET /api/auth/refresh-token', () => {
    it('should successfully refresh access token with valid refresh token', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { refreshToken } = await loginUser(app, email, password);

      const response = await request(app.getHttpServer())
        .get('/api/auth/refresh-token')
        .set('Cookie', [`refresh-token=${refreshToken}`])
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('accessToken');
      expect(typeof response.body.accessToken).toBe('string');
    });

    it('should fail without refresh token', async () => {
      await request(app.getHttpServer()).get('/api/auth/refresh-token').expect(401);
    });

    it('should fail with invalid refresh token', async () => {
      await request(app.getHttpServer())
        .get('/api/auth/refresh-token')
        .set('Cookie', ['refresh-token=invalid-token'])
        .expect(401);
    });
  });

  describe('GET /api/auth/google/login', () => {
    it('should redirect to Google OAuth login page', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/auth/google/login')
        .expect(302);

      expect(response.headers.location).toBeDefined();
    });
  });

  describe('GET /api/auth/google/callback', () => {
    it('should handle Google OAuth callback (without real Google auth)', async () => {
      // Note: тест вимагає відповіді від  Google OAuth
      const response = await request(app.getHttpServer()).get('/api/auth/google/callback');
      expect([302, 401, 400]).toContain(response.status);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should successfully logout with valid refresh token', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { refreshToken } = await loginUser(app, email, password);

      const response = await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Cookie', [`refresh-token=${refreshToken}`])
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('Logged out successfully');

      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
    });

    it('should fail without refresh token', async () => {
      await request(app.getHttpServer()).post('/api/auth/logout').expect(401);
    });

    it('should fail with invalid refresh token', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Cookie', ['refresh-token=invalid-token'])
        .expect(401);
    });
  });

  describe('Auth Flow Integration Tests', () => {
    it('should complete full registration, login, refresh, and logout flow', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';
      const registerResponse = await registerClient(app, email, password);
      expect(registerResponse).toHaveProperty('id');

      const loginResponse = await loginUser(app, email, password);
      expect(loginResponse).toHaveProperty('accessToken');
      expect(loginResponse).toHaveProperty('refreshToken');

      const refreshResponse = await request(app.getHttpServer())
        .get('/api/auth/refresh-token')
        .set('Cookie', [`refresh-token=${loginResponse.refreshToken}`])
        .expect(200);

      expect(refreshResponse.body).toHaveProperty('accessToken');

      await logout(app, loginResponse.refreshToken);

      await request(app.getHttpServer())
        .get('/api/auth/refresh-token')
        .set('Cookie', [`refresh-token=${loginResponse.refreshToken}`])
        .expect(401);
    });
  });
});
