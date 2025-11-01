import { INestApplication } from '@nestjs/common';
import request from 'supertest';

export interface TestUser {
  email: string;
  password: string;
  id?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface TestOwner {
  email: string;
  password: string;
  id?: string;
  accessToken?: string;
  refreshToken?: string;
}

export async function registerClient(
  app: INestApplication,
  email: string,
  password: string,
): Promise<{ id: string }> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/client-email-register')
    .send({ email, password })
    .expect(201);

  return response.body;
}

export async function registerOwner(
  app: INestApplication,
  email: string,
  password: string,
): Promise<{ id: string }> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/owner-email-register')
    .send({ email, password })
    .expect(201);

  return response.body;
}

export async function registerPhone(
  app: INestApplication,
  phoneNumber: string,
): Promise<{ id: string }> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/phone-register')
    .send({ phoneNumber })
    .expect(201);

  return response.body;
}

export async function loginUser(
  app: INestApplication,
  email: string,
  password: string,
): Promise<{ id: string; accessToken: string; refreshToken: string }> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({ email, password })
    .expect(201);

  const cookies = response.headers['set-cookie'] as unknown as string[] | undefined;
  let refreshToken = '';

  if (cookies && Array.isArray(cookies)) {
    const refreshCookie = cookies.find((cookie: string) => cookie.startsWith('refresh-token='));
    if (refreshCookie) {
      refreshToken = refreshCookie.split(';')[0].split('=')[1];
    }
  }

  return {
    id: response.body.id,
    accessToken: response.body.accessToken,
    refreshToken,
  };
}

export async function verifyEmail(app: INestApplication, code: string): Promise<void> {
  await request(app.getHttpServer()).get(`/api/auth/verify-email?code=${code}`).expect(302);
}

export async function verifyPhone(app: INestApplication, code: string): Promise<void> {
  await request(app.getHttpServer()).get(`/api/auth/verify-phone?code=${code}`).expect(302);
}

export async function refreshToken(
  app: INestApplication,
  refreshToken: string,
): Promise<{ id: string; accessToken: string }> {
  const response = await request(app.getHttpServer())
    .get('/api/auth/refresh-token')
    .set('Cookie', [`refresh-token=${refreshToken}`])
    .expect(200);

  return response.body;
}

export async function logout(app: INestApplication, refreshToken: string): Promise<void> {
  await request(app.getHttpServer())
    .post('/api/auth/logout')
    .set('Cookie', [`refresh-token=${refreshToken}`])
    .expect(201);
}

export async function getClientMe(
  app: INestApplication,
  accessToken: string,
): Promise<any> {
  const response = await request(app.getHttpServer())
    .get('/api/clients/me')
    .set('Authorization', `Bearer ${accessToken}`)
    .expect(200);

  return response.body;
}

export async function getOwnerMe(
  app: INestApplication,
  accessToken: string,
): Promise<any> {
  const response = await request(app.getHttpServer())
    .get('/api/owners/me')
    .set('Authorization', `Bearer ${accessToken}`)
    .expect(200);

  return response.body;
}

export async function createService(
  app: INestApplication,
  accessToken: string,
  serviceData: {
    name: string;
    description: string;
    category: string;
    address: string;
    capacity: number;
    status: boolean;
  },
): Promise<any> {
  const response = await request(app.getHttpServer())
    .post('/api/services/create-service')
    .set('Authorization', `Bearer ${accessToken}`)
    .send(serviceData)
    .expect(201);

  return response.body;
}

export async function getServices(app: INestApplication, accessToken: string): Promise<any[]> {
  const response = await request(app.getHttpServer())
    .get('/api/services')
    .set('Authorization', `Bearer ${accessToken}`)
    .expect(200);

  return response.body;
}

export async function resetDatabase(app: INestApplication): Promise<void> {
  await request(app.getHttpServer()).post('/api/reset-db').expect(201);
}

export function generateRandomEmail(): string {
  const randomString = Math.random().toString(36).substring(7);
  return `test_${randomString}@example.com`;
}

export function generateRandomPhone(): string {
  const randomNumber = Math.floor(Math.random() * 9000000000) + 1000000000;
  return randomNumber.toString();
}
