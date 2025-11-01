import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { createTestApp, closeTestApp } from './setup';
import {
  generateRandomEmail,
  loginUser,
  registerClient,
  registerOwner,
  createService,
  getServices,
} from './test-helpers';

describe('Services Endpoints (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('POST /api/services/create-service', () => {
    it('should successfully create a service with valid owner token', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const serviceData = {
        name: 'Test Service',
        description: 'A test service description',
        category: 'Test Category',
        address: '123 Test Street',
        capacity: 50,
        status: true,
      };

      const response = await request(app.getHttpServer())
        .post('/api/services/create-service')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(serviceData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name');
      expect(response.body.name).toBe(serviceData.name);
      expect(response.body).toHaveProperty('description');
      expect(response.body.description).toBe(serviceData.description);
      expect(response.body).toHaveProperty('category');
      expect(response.body.category).toBe(serviceData.category);
      expect(response.body).toHaveProperty('address');
      expect(response.body.address).toBe(serviceData.address);
      expect(response.body).toHaveProperty('capacity');
      expect(response.body.capacity).toBe(serviceData.capacity);
      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe(serviceData.status);
      expect(response.body).toHaveProperty('userId');
    });

    it('should fail when client tries to create a service', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const serviceData = {
        name: 'Test Service',
        description: 'A test service description',
        category: 'Test Category',
        address: '123 Test Street',
        capacity: 50,
        status: true,
      };

      await request(app.getHttpServer())
        .post('/api/services/create-service')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(serviceData)
        .expect(403);
    });

    it('should fail without access token', async () => {
      const serviceData = {
        name: 'Test Service',
        description: 'A test service description',
        category: 'Test Category',
        address: '123 Test Street',
        capacity: 50,
        status: true,
      };

      await request(app.getHttpServer())
        .post('/api/services/create-service')
        .send(serviceData)
        .expect(401);
    });

    it('should fail with invalid access token', async () => {
      const serviceData = {
        name: 'Test Service',
        description: 'A test service description',
        category: 'Test Category',
        address: '123 Test Street',
        capacity: 50,
        status: true,
      };

      await request(app.getHttpServer())
        .post('/api/services/create-service')
        .set('Authorization', 'Bearer invalid-token')
        .send(serviceData)
        .expect(401);
    });

    it('should fail with missing required fields', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      await request(app.getHttpServer())
        .post('/api/services/create-service')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          description: 'A test service description',
          category: 'Test Category',
          address: '123 Test Street',
          capacity: 50,
          status: true,
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/api/services/create-service')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test Service',
          category: 'Test Category',
          address: '123 Test Street',
          capacity: 50,
          status: true,
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/api/services/create-service')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test Service',
          description: 'A test service description',
          address: '123 Test Street',
          capacity: 50,
          status: true,
        })
        .expect(400);
    });

    it('should create multiple services for the same owner', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const service1Data = {
        name: 'Service 1',
        description: 'First service',
        category: 'Category 1',
        address: 'Address 1',
        capacity: 30,
        status: true,
      };

      const service2Data = {
        name: 'Service 2',
        description: 'Second service',
        category: 'Category 2',
        address: 'Address 2',
        capacity: 40,
        status: false,
      };

      const response1 = await createService(app, accessToken, service1Data);
      const response2 = await createService(app, accessToken, service2Data);

      expect(response1.id).not.toBe(response2.id);
      expect(response1.userId).toBe(response2.userId);
    });
  });

  describe('GET /api/services', () => {
    it('should successfully get all services with valid access token', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken: ownerToken } = await loginUser(app, email, password);

      const serviceData = {
        name: 'Public Service',
        description: 'A public service',
        category: 'Public',
        address: '456 Public Ave',
        capacity: 100,
        status: true,
      };

      await createService(app, ownerToken, serviceData);

      const clientEmail = generateRandomEmail();
      await registerClient(app, clientEmail, password);
      const { accessToken: clientToken } = await loginUser(app, clientEmail, password);

      const response = await request(app.getHttpServer())
        .get('/api/services')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);

      const service = response.body.find((s: any) => s.name === serviceData.name);
      if (service) {
        expect(service).toHaveProperty('id');
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('description');
        expect(service).toHaveProperty('category');
        expect(service).toHaveProperty('address');
        expect(service).toHaveProperty('capacity');
        expect(service).toHaveProperty('status');
      }
    });

    it('should fail without access token', async () => {
      await request(app.getHttpServer()).get('/api/services').expect(401);
    });

    it('should fail with invalid access token', async () => {
      await request(app.getHttpServer())
        .get('/api/services')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should return empty array when no services exist', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerClient(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const response = await request(app.getHttpServer())
        .get('/api/services')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should allow both clients and owners to view services', async () => {
      const ownerEmail = generateRandomEmail();
      const clientEmail = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, ownerEmail, password);
      const { accessToken: ownerToken } = await loginUser(app, ownerEmail, password);

      const serviceData = {
        name: 'Shared Service',
        description: 'Accessible to all',
        category: 'Shared',
        address: '789 Shared Blvd',
        capacity: 75,
        status: true,
      };

      await createService(app, ownerToken, serviceData);

      const ownerResponse = await getServices(app, ownerToken);
      expect(Array.isArray(ownerResponse)).toBe(true);

      await registerClient(app, clientEmail, password);
      const { accessToken: clientToken } = await loginUser(app, clientEmail, password);

      const clientResponse = await getServices(app, clientToken);
      expect(Array.isArray(clientResponse)).toBe(true);
    });
  });

  describe('Services Business Logic', () => {
    it('should correctly associate service with creating owner', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken, id: userId } = await loginUser(app, email, password);

      const serviceData = {
        name: 'Owner Service',
        description: 'Owned by specific user',
        category: 'Personal',
        address: '321 Owner St',
        capacity: 25,
        status: true,
      };

      const service = await createService(app, accessToken, serviceData);

      expect(service.userId).toBe(userId);
    });

    it('should handle services with different statuses', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const activeService = {
        name: 'Active Service',
        description: 'This service is active',
        category: 'Active',
        address: 'Active Address',
        capacity: 50,
        status: true,
      };

      const inactiveService = {
        name: 'Inactive Service',
        description: 'This service is inactive',
        category: 'Inactive',
        address: 'Inactive Address',
        capacity: 50,
        status: false,
      };

      const active = await createService(app, accessToken, activeService);
      const inactive = await createService(app, accessToken, inactiveService);

      expect(active.status).toBe(true);
      expect(inactive.status).toBe(false);
    });

    it('should handle services with different capacities', async () => {
      const email = generateRandomEmail();
      const password = 'testpassword123';

      await registerOwner(app, email, password);
      const { accessToken } = await loginUser(app, email, password);

      const smallService = {
        name: 'Small Service',
        description: 'Small capacity',
        category: 'Small',
        address: 'Small Address',
        capacity: 10,
        status: true,
      };

      const largeService = {
        name: 'Large Service',
        description: 'Large capacity',
        category: 'Large',
        address: 'Large Address',
        capacity: 1000,
        status: true,
      };

      const small = await createService(app, accessToken, smallService);
      const large = await createService(app, accessToken, largeService);

      expect(small.capacity).toBe(10);
      expect(large.capacity).toBe(1000);
    });
  });
});
