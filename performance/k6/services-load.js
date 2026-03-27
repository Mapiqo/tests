import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const headers = { 'Content-Type': 'application/json' };

  // 1. List all services
  const servicesRes = http.get(`${BASE_URL}/services/`, { headers });
  check(servicesRes, { 'GET /services/ is 200': (r) => r.status === 200 });

  const services = JSON.parse(servicesRes.body);
  if (!services.length) return;

  const service = services[Math.floor(Math.random() * services.length)];
  const serviceName = service.name || service.serviceName;
  const serviceId = service._id || service.id;

  sleep(Math.random() + 0.5);

  // 2. Get service by name
  const serviceRes = http.get(`${BASE_URL}/services/${encodeURIComponent(serviceName)}`, { headers });
  check(serviceRes, { 'GET /services/:name is 200': (r) => r.status === 200 });

  sleep(Math.random() + 0.5);

  // 3. Get seats for service
  const seatsRes = http.get(`${BASE_URL}/seats/${serviceId}`, { headers });
  check(seatsRes, { 'GET /seats/:serviceId is 200': (r) => r.status === 200 });

  sleep(Math.random() + 0.5);

  // 4. Get service map
  const mapRes = http.get(`${BASE_URL}/services-map/${serviceId}`, { headers });
  check(mapRes, { 'GET /services-map/:serviceId is 200': (r) => r.status === 200 });

  sleep(Math.random() + 0.5);
}
