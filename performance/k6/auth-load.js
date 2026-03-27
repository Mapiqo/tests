import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 100 },
    { duration: '2m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<300'],
    http_req_failed: ['rate<0.05'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  // 1. Login
  const loginRes = http.post(`${BASE_URL}/auth/login`, JSON.stringify({
    email: 'loadtest@example.com',
    password: 'Test1234!',
  }), { headers: { 'Content-Type': 'application/json' } });
  check(loginRes, { 'POST /auth/login is 200': (r) => r.status === 200 });

  const body = JSON.parse(loginRes.body);
  const refreshToken = body.refreshToken || '';

  sleep(1);

  // 2. Refresh token
  const refreshRes = http.get(`${BASE_URL}/auth/refresh-token`, {
    headers: { 'x-refresh-token': refreshToken },
  });
  check(refreshRes, { 'GET /auth/refresh-token is 200': (r) => r.status === 200 });

  sleep(1);

  // 3. Logout
  const logoutRes = http.post(`${BASE_URL}/auth/logout`, null, {
    headers: { Authorization: `Bearer ${body.accessToken || ''}` },
  });
  check(logoutRes, { 'POST /auth/logout is 200': (r) => r.status === 200 });

  sleep(1);
}
