import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 50 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export function setup() {
  const loginRes = http.post(`${BASE_URL}/auth/login`, JSON.stringify({
    email: 'loadtest@example.com',
    password: 'Test1234!',
  }), { headers: { 'Content-Type': 'application/json' } });

  check(loginRes, { 'login succeeded': (r) => r.status === 200 });

  const body = JSON.parse(loginRes.body);
  return { accessToken: body.accessToken };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${data.accessToken}`,
  };

  // 1. Get services
  const servicesRes = http.get(`${BASE_URL}/services/`, { headers });
  check(servicesRes, { 'GET /services/ is 200': (r) => r.status === 200 });

  const services = JSON.parse(servicesRes.body);
  const serviceId = services[0]?._id || 'default-service-id';

  sleep(Math.random() * 2 + 1);

  // 2. Get unavailable slots
  const unavailableRes = http.get(
    `${BASE_URL}/bookings/unavailable?serviceId=${serviceId}&date=2026-04-01`,
    { headers },
  );
  check(unavailableRes, { 'GET /bookings/unavailable is 200': (r) => r.status === 200 });

  sleep(Math.random() * 2 + 1);

  // 3. Create booking
  const bookingRes = http.post(`${BASE_URL}/bookings/create`, JSON.stringify({
    seatId: 'seat-001',
    date: '2026-04-01',
    startTime: '09:00',
    endTime: '10:00',
  }), { headers });
  check(bookingRes, { 'POST /bookings/create is 201': (r) => r.status === 201 });

  sleep(Math.random() * 2 + 1);
}
