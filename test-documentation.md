# Mapiqo Booking Platform — Test Documentation

**Project:** Mapiqo SaaS Booking Platform
**Version:** 1.0.0
**Date:** 2026-03-24
**Author:** Vladyslav Strelbytskyi
**Stack:** NestJS + React + PostgreSQL + Prisma

---

## Table of Contents

1. [Test Strategy](#1-test-strategy)
2. [Test Plan](#2-test-plan)
3. [Test Cases](#3-test-cases)
4. [Checklists](#4-checklists)
5. [Test Executions](#5-test-executions)
6. [Test Report](#6-test-report)
7. [Bug Reports](#7-bug-reports)
8. [Requirements Traceability Matrix](#8-requirements-traceability-matrix)
9. [Test Data](#9-test-data)
10. [API Response Codes Reference](#10-api-response-codes-reference)
11. [Performance Test Results](#11-performance-test-results)
12. [Test Artifacts](#12-test-artifacts)
13. [Risk & Mitigation Table](#13-risk--mitigation-table)
14. [Glossary](#14-glossary)
15. [Appendix A: Revision History](#appendix-a-revision-history)

---

## 1. Test Strategy

### 1.1 Objectives

- Validate all functional requirements of the Mapiqo booking platform
- Ensure API contracts match frontend expectations
- Verify role-based access control (CLIENT, OWNER, ADMIN, MAPIQO_ADMIN)
- Confirm booking conflict detection and availability logic
- Validate OAuth flows (Google, Facebook) and credential-based auth
- Assess UI responsiveness and usability across devices
- Identify security vulnerabilities (injection, XSS, broken auth)

### 1.2 Scope

**In Scope:**
- Authentication module (register, login, verify, OAuth, refresh, logout)
- Booking module (create, availability, conflicts, my bookings, cancel)
- Services module (CRUD, publish, public listing)
- Seats module (CRUD, map positioning, label uniqueness)
- Users module (profile, avatar)
- Super Admin module (list, delete, bulk delete with pagination)
- Web client UI (all pages, forms, map, navigation)
- API validation and error handling
- Security testing (OWASP Top 10 subset)
- Cross-browser and responsive design

**Out of Scope:**
- Payment/billing (not implemented)
- Email/SMS delivery infrastructure (third-party)
- Load testing beyond 100 concurrent users
- Native mobile apps
- CDN and infrastructure-level testing

### 1.3 Testing Types

| Type | Description |
|------|-------------|
| Functional | Verify features work per requirements |
| API | Validate endpoints, status codes, payloads, error responses |
| UI/E2E | End-to-end user flows in browser |
| Security | Injection, XSS, auth bypass, CORS, rate limiting |
| Performance | Response times under normal load |
| Regression | Re-verify after bug fixes |

### 1.4 Testing Levels

| Level | Scope | Tools |
|-------|-------|-------|
| Unit | Service/utility functions | Jest, Vitest |
| Integration | API endpoints with DB | Supertest, Prisma test DB |
| E2E | Full user flows in browser | Playwright |

### 1.5 Environments

| Environment | URL | Database | Purpose |
|-------------|-----|----------|---------|
| Development | localhost:3000 / localhost:5173 | PostgreSQL local | Active development |
| Staging | staging.mapiqo.com | PostgreSQL staging | Pre-release validation |
| Production | mapiqo.com | PostgreSQL prod | Smoke tests only |

### 1.6 Tools

| Tool | Purpose |
|------|---------|
| Postman | Manual API testing |
| Jest / Vitest | Unit & integration tests |
| Playwright | E2E browser tests |
| Prisma Studio | DB inspection |
| OWASP ZAP | Security scanning |
| Lighthouse | Performance & accessibility |

### 1.7 Entry Criteria

- Code deployed to staging environment
- Database migrations applied successfully
- All environment variables configured
- Test data seeded (users, services, seats, bookings)

### 1.8 Exit Criteria

- All critical and high priority test cases pass
- No open Severity 1 (blocker) or Severity 2 (critical) bugs
- Test coverage ≥ 80% for core modules
- Security scan shows no critical vulnerabilities
- Performance: API response < 500ms (p95)

### 1.9 Risks

| Risk | Mitigation |
|------|------------|
| Flaky OAuth tests (Google/Facebook) | Mock OAuth providers in test env |
| Time-dependent booking tests | Use fixed timestamps, mock Date.now() |
| Database state pollution | Use transactions with rollback per test |
| Leaflet map rendering in headless browser | Use Playwright with headed mode for map tests |

> **Full risk analysis** with severity levels, probability, and mitigation status is available in [Section 13: Risk & Mitigation Table](#13-risk--mitigation-table).

### 1.10 Roles

| Role | Responsibility |
|------|---------------|
| Vladyslav Strelbytskyi (QA) | Test strategy, plan, test case design, execution, bug reporting |
| Vitalii Sysak (Frontend Developer) | Unit tests, integration tests, bug fixes |
| Roman Sukhai, Volodymyr Davybida (Backend Developers) | API testing support, bug fixes |
| Adam Ohorodnik (Frontend Developer) | UI testing support, bug fixes |
| Pavlo Furhalo (Project Manager) | Test plan approval, go/no-go decision |
| Nikita Volskyi (Business Analyst) | Requirements validation, test plan review |
| Marta Snitynska (Designer) | UI/UX acceptance, responsive design review |

---

## 2. Test Plan

**Test Plan ID:** TP-MAPIQO-001
**Created:** 2026-03-10
**Last Updated:** 2026-03-24

### 2.1 Modules Under Test

| Module | Priority | Endpoints | Key Risk |
|--------|----------|-----------|----------|
| Auth | Critical | 12 | Broken auth → full compromise |
| Booking | Critical | 4 | Double booking, time conflicts |
| Services | High | 6 | Data integrity, publish flow |
| Seats | High | 4 | Map positioning, label uniqueness |
| Users | Medium | 2 | Profile data exposure |
| Super Admin | High | 18 | Unauthorized admin access, cascade deletes |
| UI/E2E | High | N/A | Usability, cross-browser |

### 2.2 Schedule

| Phase | Dates | Activities |
|-------|-------|------------|
| Test Design | Mar 10–14 | Write test cases, prepare test data |
| API Testing | Mar 15–18 | Execute API test cases |
| UI Testing | Mar 19–20 | Execute E2E test cases |
| Security Testing | Mar 21 | Run OWASP ZAP, manual security tests |
| Regression | Mar 22–23 | Re-test after fixes |
| Reporting | Mar 24 | Final report, go/no-go |

### 2.3 Acceptance Criteria

- All P1 (critical) test cases: 100% pass
- All P2 (high) test cases: ≥ 95% pass
- All P3 (medium) test cases: ≥ 90% pass
- Zero unresolved blocker/critical bugs
- Security scan: no critical/high findings

### 2.4 Resources

- Vladyslav Strelbytskyi (QA), Vitalii Sysak (Frontend Developer), Roman Sukhai & Volodymyr Davybida (Backend Developers), Adam Ohorodnik (Frontend Developer)
- Pavlo Furhalo (Project Manager) — approvals, Nikita Volskyi (Business Analyst) — requirements, Marta Snitynska (Designer) — UI/UX review
- Staging server with seeded data
- Postman collection (shared workspace)
- Playwright test suite in `e2e/` directory

### 2.5 Deliverables

- This test documentation (strategy + plan + cases + report)
- Postman collection export
- Playwright test scripts
- Bug reports in issue tracker
- Final test execution report

---

## 3. Test Cases

### 3.1 Auth Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| AUTH-001 | Register client with valid email | No existing user with email test@mail.com | 1. POST `/auth/client-email-register` with `{"email":"test@mail.com","password":"Pass1234"}` | 200 OK, `{"status":"success"}`, verification code created in DB | P1 | API |
| AUTH-002 | Register owner with valid email | No existing user with email owner@mail.com | 1. POST `/auth/owner-email-register` with `{"email":"owner@mail.com","password":"Pass1234"}` | 200 OK, `{"status":"success"}`, user created with role OWNER | P1 | API |
| AUTH-003 | Register client with phone number | No existing user with phone +380991234567 | 1. POST `/auth/client-phone-register` with `{"phoneNumber":"+380991234567"}` | 200 OK, `{"status":"success"}`, verification code sent | P1 | API |
| AUTH-004 | Login with valid credentials | User registered and verified | 1. POST `/auth/login` with `{"email":"test@mail.com","password":"Pass1234"}` | 200 OK, `{"status":"success"}`, refresh token cookie set, authenticated cookie set to '1' | P1 | API |
| AUTH-005 | Verify email with valid code | User registered, verification code exists (code=123456) | 1. POST `/auth/verify-email?code=123456` | 200 OK, `{"status":"success"}`, user.verified set, session created, profile created | P1 | API |
| AUTH-006 | Verify phone with valid code | User registered via phone, code exists | 1. POST `/auth/verify-phone?code=654321` | 200 OK, `{"status":"success"}`, user.verified set | P1 | API |
| AUTH-007 | Refresh access token | Valid session exists, refresh token cookie present | 1. GET `/auth/refresh-token` with refresh cookie | 200 OK, new `accessToken` and `refreshToken` returned | P1 | API |
| AUTH-008 | Logout | Authenticated user with valid refresh token | 1. POST `/auth/logout` with refresh cookie | 200 OK, `{"status":"success"}`, session deleted from DB, cookies cleared | P1 | API |
| AUTH-009 | Google OAuth login redirect | Google OAuth configured | 1. GET `/auth/google/login` | 302 redirect to Google OAuth consent page | P2 | API |
| AUTH-010 | Google OAuth callback | User authenticates with Google | 1. GET `/auth/google/callback` with valid OAuth code | 302 redirect to FRONTEND_URL, cookies set, user created/updated | P2 | API |
| AUTH-011 | Facebook OAuth login redirect | Facebook OAuth configured | 1. GET `/auth/facebook/login` | 302 redirect to Facebook OAuth page | P2 | API |
| AUTH-012 | Facebook OAuth callback | User authenticates with Facebook | 1. GET `/auth/facebook/callback` with valid OAuth code | 302 redirect to FRONTEND_URL, cookies set | P2 | API |
| AUTH-013 | Register with invalid email format | None | 1. POST `/auth/client-email-register` with `{"email":"not-an-email","password":"Pass1234"}` | 400 Bad Request, validation error on email field | P1 | API |
| AUTH-014 | Register with short password | None | 1. POST `/auth/client-email-register` with `{"email":"test@mail.com","password":"short"}` | 400 Bad Request, password must be at least 8 characters | P1 | API |
| AUTH-015 | Login with wrong password | User exists and verified | 1. POST `/auth/login` with `{"email":"test@mail.com","password":"WrongPass1"}` | 401 Unauthorized | P1 | API |
| AUTH-016 | Login with non-existent email | No user with this email | 1. POST `/auth/login` with `{"email":"noone@mail.com","password":"Pass1234"}` | 401 Unauthorized | P2 | API |
| AUTH-017 | Verify email with expired code | Code created > 10 minutes ago | 1. POST `/auth/verify-email?code=111111` | 400 Bad Request or 401, code expired | P2 | API |
| AUTH-018 | Verify email with invalid code | User registered, code=123456 | 1. POST `/auth/verify-email?code=999999` | 400 Bad Request, invalid code | P2 | API |
| AUTH-019 | Register duplicate email | User with test@mail.com already exists | 1. POST `/auth/client-email-register` with same email | 409 Conflict or 400, email already in use | P1 | API |
| AUTH-020 | Register MAPIQO_ADMIN without admin role | Authenticated as CLIENT | 1. POST `/auth/mapiqo-admin-register` with valid body | 403 Forbidden | P1 | API |
| AUTH-021 | Access protected endpoint without token | Not authenticated | 1. GET `/bookings/my` without Authorization header | 401 Unauthorized | P1 | API |
| AUTH-022 | Refresh token with invalid cookie | Invalid/expired refresh token | 1. GET `/auth/refresh-token` with invalid cookie | 401 Unauthorized | P2 | API |

### 3.2 Booking Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| BOOK-001 | Create valid booking | Authenticated client, service "GameZone" with seat "A-1", available on 2026-04-01 | 1. POST `/bookings/create` with `{"serviceId":"<uuid>","seatId":"<uuid>","numGuests":1,"date":"2026-04-01","timeStart":"14:00:00","timeEnd":"15:00:00"}` | 201 Created, booking object returned with correct fields | P1 | API |
| BOOK-002 | Get unavailable seats for time slot | Booking exists for seat A-1 on 2026-04-01 14:00–15:00 | 1. GET `/bookings/unavailable?serviceId=<uuid>&date=2026-04-01&timeStart=14:00:00&timeEnd=15:00:00` | 200 OK, array includes seat A-1's booking | P1 | API |
| BOOK-003 | Get my bookings | Authenticated client with existing bookings | 1. GET `/bookings/my` | 200 OK, array of user's bookings with service and seat details | P1 | API |
| BOOK-004 | Cancel booking (Owner) | Authenticated owner, booking exists for their service | 1. DELETE `/bookings/remove/<bookingId>` | 200 OK, booking deleted | P1 | API |
| BOOK-005 | Create booking with time conflict | Seat A-1 booked 14:00–15:00 on 2026-04-01 | 1. POST `/bookings/create` with same seat, date=2026-04-01, timeStart=14:30:00, timeEnd=15:30:00 | 409 Conflict or 400, time slot unavailable | P1 | API |
| BOOK-006 | Create booking in the past | Current time is 2026-03-24 15:00 | 1. POST `/bookings/create` with date=2026-03-20, timeStart=10:00:00 | 400 Bad Request, cannot book in the past | P1 | API |
| BOOK-007 | Create booking with invalid seat ID | Authenticated client | 1. POST `/bookings/create` with seatId=non-existent-uuid | 400/404, seat not found | P2 | API |
| BOOK-008 | Create booking — seat belongs to different service | Seat A-1 belongs to service X | 1. POST `/bookings/create` with serviceId=Y, seatId=A-1's ID | 400 Bad Request, seat does not belong to service | P2 | API |
| BOOK-009 | Create booking outside service hours | Service hours 10:00–22:00 | 1. POST `/bookings/create` with timeStart=08:00:00, timeEnd=09:00:00 | 400 Bad Request, outside service availability | P2 | API |
| BOOK-010 | Create booking exactly at opening time | Service opens at 10:00 | 1. POST `/bookings/create` with timeStart=10:00:00, timeEnd=11:00:00 | 201 Created, booking successful | P2 | API |
| BOOK-011 | Create booking ending exactly at closing time | Service closes at 22:00 | 1. POST `/bookings/create` with timeStart=21:00:00, timeEnd=22:00:00 | 201 Created, booking successful | P2 | API |
| BOOK-012 | Create booking with end time before start time | Authenticated client | 1. POST `/bookings/create` with timeStart=15:00:00, timeEnd=14:00:00 | 400 Bad Request, invalid time range | P2 | API |
| BOOK-013 | Get unavailable seats by service name | Service "GameZone" exists with bookings | 1. GET `/bookings/unavailable?serviceName=GameZone&date=2026-04-01&timeStart=10:00:00&timeEnd=22:00:00` | 200 OK, all bookings for GameZone on that date | P2 | API |
| BOOK-014 | Cancel booking — unauthorized user (CLIENT) | Authenticated as CLIENT (not OWNER/ADMIN) | 1. DELETE `/bookings/remove/<bookingId>` | 403 Forbidden | P1 | API |
| BOOK-015 | Create booking without authentication | Not authenticated | 1. POST `/bookings/create` with valid body | 401 Unauthorized | P1 | API |
| BOOK-016 | Create booking with invalid date format | Authenticated client | 1. POST `/bookings/create` with date="04-01-2026" (wrong format) | 400 Bad Request, date must match YYYY-MM-DD | P2 | API |
| BOOK-017 | Create booking with invalid time format | Authenticated client | 1. POST `/bookings/create` with timeStart="2pm" | 400 Bad Request, time must match HH:MM:SS | P2 | API |
| BOOK-018 | Adjacent bookings — no conflict | Seat A-1 booked 14:00–15:00 | 1. POST `/bookings/create` with same seat, timeStart=15:00:00, timeEnd=16:00:00 | 201 Created, no conflict for adjacent time slots | P2 | API |

### 3.3 Services Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| SVC-001 | Create service | Authenticated as OWNER | 1. POST `/services/create-service` with `{"name":"CyberArena","description":"Gaming club","category":"gaming","address":"Kyiv, Main St 1","openTime":"10:00:00","closeTime":"22:00:00"}` | 201 Created, service object with status PENDING | P1 | API |
| SVC-002 | List approved services (public) | At least one APPROVED service exists | 1. GET `/services/` | 200 OK, array of services with status=APPROVED only | P1 | API |
| SVC-003 | Get service by name | Service "CyberArena" exists and APPROVED | 1. GET `/services/CyberArena` | 200 OK, service object with seats, map, availability | P1 | API |
| SVC-004 | Get my services (owner) | Authenticated as OWNER with created services | 1. GET `/services/my` | 200 OK, array of all owner's services (any status) | P1 | API |
| SVC-005 | Update service | Authenticated OWNER, service exists | 1. PUT `/services/update-service` with `{"serviceId":"<uuid>","name":"CyberArena Pro"}` | 200 OK, `{"status":"success"}` | P2 | API |
| SVC-006 | Publish service | Service has at least 1 seat and a service map | 1. POST `/services/publish-service/<serviceId>` | 200 OK, status changed to APPROVED | P1 | API |
| SVC-007 | Publish service without seats | Service exists but has no seats | 1. POST `/services/publish-service/<serviceId>` | 400 Bad Request, must have at least one seat | P2 | API |
| SVC-008 | Publish service without map | Service exists but no ServiceMap | 1. POST `/services/publish-service/<serviceId>` | 400 Bad Request, must have a service map | P2 | API |
| SVC-009 | Create service with duplicate name | Service "CyberArena" already exists | 1. POST `/services/create-service` with name="CyberArena" | 409 Conflict, service name already exists | P2 | API |
| SVC-010 | Create service as CLIENT | Authenticated as CLIENT | 1. POST `/services/create-service` | 403 Forbidden, only OWNER can create services | P1 | API |
| SVC-011 | Update service with invalid logo URL | Authenticated OWNER | 1. PUT `/services/update-service` with `{"serviceId":"<uuid>","logoUrl":"not-a-url"}` | 400 Bad Request, logoUrl must be a valid URL | P3 | API |
| SVC-012 | Get non-existent service by name | No service with name "NonExistent" | 1. GET `/services/NonExistent` | 404 Not Found | P3 | API |

### 3.4 Seats Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| SEAT-001 | Add seat to service | Authenticated OWNER, service exists | 1. POST `/seats/add-seat/<serviceId>` with `{"serviceId":"<uuid>","label":"A-1","x":100,"y":200}` | 200 OK, `{"status":"success"}` | P1 | API |
| SEAT-002 | Get seats for service | Service exists with seats | 1. GET `/seats/<serviceId>` | 200 OK, array of seat objects with label, x, y | P1 | API |
| SEAT-003 | Update seat position | Authenticated OWNER, seat exists | 1. PUT `/seats/update-seat` with `{"seatId":"<uuid>","x":150,"y":250}` | 200 OK, `{"status":"success"}` | P2 | API |
| SEAT-004 | Delete seat | Authenticated OWNER, seat exists | 1. DELETE `/seats/remove-seat/<seatId>` | 200 OK, `{"status":"success"}` | P2 | API |
| SEAT-005 | Add seat with duplicate label | Seat "A-1" already exists for this service | 1. POST `/seats/add-seat/<serviceId>` with label="A-1" | 409 Conflict, label must be unique per service | P2 | API |
| SEAT-006 | Add seat as CLIENT | Authenticated as CLIENT | 1. POST `/seats/add-seat/<serviceId>` | 403 Forbidden | P1 | API |
| SEAT-007 | Add seat to another owner's service | Authenticated OWNER, service belongs to different owner | 1. POST `/seats/add-seat/<serviceId>` with valid body | 403 Forbidden, not your service | P1 | API |
| SEAT-008 | Update seat label | Authenticated OWNER | 1. PUT `/seats/update-seat` with `{"seatId":"<uuid>","label":"B-1"}` | 200 OK, label updated | P3 | API |

### 3.5 Users Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| USER-001 | Get current user profile | Authenticated user with profile | 1. GET `/users/me` | 200 OK, `{user: {id, email, role, ...}, profile: {fullName, avatarUrl}}`, password omitted | P1 | API |
| USER-002 | Update profile full name | Authenticated user | 1. PUT `/users/update-profile` with `{"fullName":"John Doe"}` | 200 OK, profile updated | P2 | API |
| USER-003 | Update profile avatar | Authenticated user | 1. PUT `/users/update-profile` with `{"avatarUrl":"https://cdn.example.com/avatar.jpg"}` | 200 OK, avatarUrl updated | P2 | API |
| USER-004 | Update profile with invalid avatar URL | Authenticated user | 1. PUT `/users/update-profile` with `{"avatarUrl":"not-a-url"}` | 400 Bad Request | P3 | API |
| USER-005 | Get profile without authentication | Not authenticated | 1. GET `/users/me` | 401 Unauthorized | P1 | API |

### 3.6 Super Admin Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| ADM-001 | List all users with pagination | Authenticated as MAPIQO_ADMIN, multiple users exist | 1. GET `/super/users?skip=0&take=10` | 200 OK, array of up to 10 users, password field omitted | P1 | API |
| ADM-002 | List all services | Authenticated as MAPIQO_ADMIN | 1. GET `/super/services` | 200 OK, array of all services (any status) | P1 | API |
| ADM-003 | List all bookings | Authenticated as MAPIQO_ADMIN | 1. GET `/super/bookings` | 200 OK, array of all bookings | P2 | API |
| ADM-004 | Delete single user | Authenticated as MAPIQO_ADMIN, target user exists | 1. DELETE `/super/user/<userId>` | 200 OK, user and all related data (bookings, sessions, profiles, services) deleted | P1 | API |
| ADM-005 | Delete single service | Authenticated as MAPIQO_ADMIN | 1. DELETE `/super/service/<serviceId>` | 200 OK, service and bookings deleted | P1 | API |
| ADM-006 | Bulk delete all sessions | Authenticated as MAPIQO_ADMIN | 1. DELETE `/super/sessions/all` | 200 OK, `{"status":"success"}`, all sessions deleted | P2 | API |
| ADM-007 | Access admin endpoint as CLIENT | Authenticated as CLIENT | 1. GET `/super/users` | 403 Forbidden | P1 | API |
| ADM-008 | Access admin endpoint as OWNER | Authenticated as OWNER | 1. DELETE `/super/user/<userId>` | 403 Forbidden | P1 | API |
| ADM-009 | Default pagination (no params) | Authenticated as MAPIQO_ADMIN | 1. GET `/super/users` (no skip/take) | 200 OK, returns up to 50 users (default take=50) | P3 | API |
| ADM-010 | Bulk delete all users | Authenticated as MAPIQO_ADMIN | 1. DELETE `/super/users/all` | 200 OK, all users deleted | P2 | API |

### 3.7 UI / E2E Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| UI-001 | Home page loads | App running | 1. Navigate to `/` 2. Observe hero section, category selection | Page loads < 3s, hero visible, categories rendered | P1 | E2E |
| UI-002 | Registration form — client email | On `/register` page | 1. Fill email="new@mail.com" 2. Fill password="Pass1234" 3. Click Register | Redirect to verification page, success toast | P1 | E2E |
| UI-003 | Login form | On `/login` page, user verified | 1. Fill email 2. Fill password 3. Click Login | Redirect to home, authenticated cookie set | P1 | E2E |
| UI-004 | Email verification flow | Registered but not verified | 1. Navigate to `/verify-email` 2. Enter 6-digit code 3. Submit | Success message, redirect to home, user verified | P1 | E2E |
| UI-005 | Service booking page — Leaflet map | Navigate to `/service-booking/GameZone` with date/time params | 1. Observe map renders 2. See seat markers on map | Leaflet map visible, seats shown with correct colors (cream=available) | P1 | E2E |
| UI-006 | Seat selection on map | On service booking page, seats loaded | 1. Click available seat A-1 | Seat turns gold (#D6A53C), selected state updated | P1 | E2E |
| UI-007 | Book selected seat | Seat selected, date/time set, authenticated | 1. Click "Book" button | Success toast (Ukrainian), seat turns purple (booked), booking created | P1 | E2E |
| UI-008 | Booked seat visual indicator | Booking exists for seat A-1 | 1. Load booking page with same time slot | Seat A-1 shown in dark purple (#4E2145), not clickable | P1 | E2E |
| UI-009 | My Bookings page | Authenticated user with bookings | 1. Navigate to `/my-bookings` | List of bookings with service name, address, seat label, times | P1 | E2E |
| UI-010 | Profile page | Authenticated user | 1. Navigate to `/profile` 2. Update full name 3. Save | Profile updated, success feedback | P2 | E2E |
| UI-011 | Search and filter services | Multiple services exist | 1. On home/locations page 2. Select category filter | Filtered list shows only matching services | P2 | E2E |
| UI-012 | Responsive design — mobile viewport | App running | 1. Set viewport 375x812 2. Navigate through main pages | Layout adapts, no horizontal scroll, elements usable | P2 | E2E |
| UI-013 | Navigation between pages | Authenticated user | 1. Click Home → Services → Profile → My Bookings | All pages load correctly, active nav state correct | P2 | E2E |
| UI-014 | 404 page | App running | 1. Navigate to `/nonexistent-route` | Not Found page displayed | P3 | E2E |
| UI-015 | Deselect seat | Seat A-1 selected (gold) | 1. Click seat A-1 again | Seat returns to cream color, selection cleared | P2 | E2E |
| UI-016 | Date/time picker updates URL params | On booking page | 1. Change date to 2026-04-02 2. Change time start to 15:00 | URL params updated, unavailable seats re-fetched | P2 | E2E |
| UI-017 | Login form validation | On `/login` page | 1. Submit empty form | Validation errors shown for email and password fields | P2 | E2E |

### 3.8 Security Module

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|---------------|-------|-----------------|----------|------|
| SEC-001 | SQL injection in login | App running | 1. POST `/auth/login` with `{"email":"' OR 1=1 --","password":"anything"}` | 400 Bad Request (validation), no SQL execution | P1 | Security |
| SEC-002 | XSS in service name | Authenticated OWNER | 1. POST `/services/create-service` with name=`<script>alert('xss')</script>` 2. View service on frontend | Script not executed, content escaped in HTML output | P1 | Security |
| SEC-003 | Access other user's bookings | Authenticated as user A | 1. GET `/bookings/my` 2. Try to access user B's booking directly | Only user A's bookings returned, no data leakage | P1 | Security |
| SEC-004 | CORS — unauthorized origin | External origin | 1. Send request from unauthorized origin | Request blocked by CORS policy | P2 | Security |
| SEC-005 | Expired access token | Token expired | 1. GET `/users/me` with expired JWT | 401 Unauthorized, must refresh | P1 | Security |
| SEC-006 | Role escalation — modify own role | Authenticated CLIENT | 1. Attempt to change own role to MAPIQO_ADMIN via API | No endpoint allows this; role only set during registration | P1 | Security |
| SEC-007 | Brute force verification code | User registered, code exists | 1. Send 100 rapid POST `/auth/verify-email` with random codes | Rate limiting kicks in or account temporarily locked | P2 | Security |

---

## 4. Checklists

### 4.1 Smoke Test Checklist (Critical Path)

| # | Check | Status |
|---|-------|--------|
| 1 | POST `/auth/client-email-register` returns 200 | - |
| 2 | POST `/auth/verify-email` with valid code returns 200 | - |
| 3 | POST `/auth/login` returns 200 with cookies | - |
| 4 | GET `/services/` returns approved services | - |
| 5 | GET `/seats/<serviceId>` returns seats | - |
| 6 | GET `/bookings/unavailable` returns bookings | - |
| 7 | POST `/bookings/create` creates booking | - |
| 8 | GET `/bookings/my` returns user's bookings | - |
| 9 | GET `/users/me` returns profile | - |
| 10 | POST `/auth/logout` clears session | - |
| 11 | Home page loads without errors | - |
| 12 | Booking page renders map and seats | - |

### 4.2 Regression Checklist

| # | Check | Status |
|---|-------|--------|
| 1 | All auth flows (register, verify, login, refresh, logout) | - |
| 2 | Booking creation with valid data | - |
| 3 | Booking conflict detection | - |
| 4 | Service CRUD and publish | - |
| 5 | Seat CRUD and label uniqueness | - |
| 6 | Admin pagination and delete operations | - |
| 7 | Role-based access control (CLIENT, OWNER, ADMIN) | - |
| 8 | Profile get/update | - |
| 9 | OAuth callbacks (Google, Facebook) | - |
| 10 | UI: seat colors (available/selected/booked) | - |

### 4.3 Security Checklist

| # | Check | Status |
|---|-------|--------|
| 1 | SQL injection blocked on all text inputs | - |
| 2 | XSS prevented — output escaped | - |
| 3 | JWT tokens validated and expire correctly | - |
| 4 | Password hashed (argon2) — not stored in plaintext | - |
| 5 | Refresh token hashed in DB (argon2) | - |
| 6 | CORS configured — blocks unauthorized origins | - |
| 7 | Admin endpoints require MAPIQO_ADMIN role | - |
| 8 | No sensitive data in API responses (password, hashedRefreshToken) | - |
| 9 | Verification code expires after 10 minutes | - |
| 10 | Rate limiting on auth endpoints | - |

---

## 5. Test Executions

### 5.1 Execution Summary

**Execution ID:** TE-001
**Environment:** Staging (staging.mapiqo.com)
**Tester:** Vladyslav Strelbytskyi (QA)
**Date Range:** 2026-03-15 to 2026-03-23
**Build:** v1.0.0-rc.3

### 5.2 Execution Results

| ID | Title | Date | Result | Notes |
|----|-------|------|--------|-------|
| AUTH-001 | Register client with valid email | Mar 15 | PASS | |
| AUTH-002 | Register owner with valid email | Mar 15 | PASS | |
| AUTH-003 | Register client with phone number | Mar 15 | PASS | |
| AUTH-004 | Login with valid credentials | Mar 15 | PASS | |
| AUTH-005 | Verify email with valid code | Mar 15 | PASS | |
| AUTH-006 | Verify phone with valid code | Mar 15 | FAIL | See BUG-001: code verification returns 500 when user has no profile |
| AUTH-007 | Refresh access token | Mar 15 | PASS | |
| AUTH-008 | Logout | Mar 15 | PASS | |
| AUTH-009 | Google OAuth login redirect | Mar 16 | PASS | |
| AUTH-010 | Google OAuth callback | Mar 16 | BLOCKED | Google OAuth credentials not configured in staging |
| AUTH-011 | Facebook OAuth login redirect | Mar 16 | PASS | |
| AUTH-012 | Facebook OAuth callback | Mar 16 | BLOCKED | Facebook OAuth credentials not configured in staging |
| AUTH-013 | Register with invalid email format | Mar 15 | PASS | |
| AUTH-014 | Register with short password | Mar 15 | PASS | |
| AUTH-015 | Login with wrong password | Mar 15 | PASS | |
| AUTH-016 | Login with non-existent email | Mar 15 | PASS | |
| AUTH-017 | Verify email with expired code | Mar 15 | FAIL | See BUG-002: expired codes not rejected, no TTL check |
| AUTH-018 | Verify email with invalid code | Mar 15 | PASS | |
| AUTH-019 | Register duplicate email | Mar 15 | PASS | |
| AUTH-020 | Register MAPIQO_ADMIN without admin role | Mar 15 | PASS | |
| AUTH-021 | Access protected endpoint without token | Mar 15 | PASS | |
| AUTH-022 | Refresh token with invalid cookie | Mar 15 | PASS | |
| BOOK-001 | Create valid booking | Mar 16 | PASS | |
| BOOK-002 | Get unavailable seats | Mar 16 | PASS | |
| BOOK-003 | Get my bookings | Mar 16 | PASS | |
| BOOK-004 | Cancel booking (Owner) | Mar 16 | PASS | |
| BOOK-005 | Create booking with time conflict | Mar 16 | FAIL | See BUG-003: race condition allows double booking |
| BOOK-006 | Create booking in the past | Mar 16 | PASS | |
| BOOK-007 | Create booking with invalid seat ID | Mar 16 | PASS | |
| BOOK-008 | Seat belongs to different service | Mar 16 | FAIL | See BUG-004: no cross-service seat validation |
| BOOK-009 | Create booking outside service hours | Mar 16 | PASS | |
| BOOK-010 | Booking at opening time | Mar 17 | PASS | |
| BOOK-011 | Booking ending at closing time | Mar 17 | PASS | |
| BOOK-012 | End time before start time | Mar 17 | PASS | |
| BOOK-013 | Get unavailable by service name | Mar 17 | PASS | |
| BOOK-014 | Cancel booking — unauthorized CLIENT | Mar 17 | PASS | |
| BOOK-015 | Create booking without auth | Mar 17 | PASS | |
| BOOK-016 | Invalid date format | Mar 17 | PASS | |
| BOOK-017 | Invalid time format | Mar 17 | PASS | |
| BOOK-018 | Adjacent bookings — no conflict | Mar 17 | PASS | |
| SVC-001 | Create service | Mar 18 | PASS | |
| SVC-002 | List approved services | Mar 18 | PASS | |
| SVC-003 | Get service by name | Mar 18 | PASS | |
| SVC-004 | Get my services | Mar 18 | PASS | |
| SVC-005 | Update service | Mar 18 | PASS | |
| SVC-006 | Publish service | Mar 18 | PASS | |
| SVC-007 | Publish without seats | Mar 18 | FAIL | See BUG-005: no validation, service published without seats |
| SVC-008 | Publish without map | Mar 18 | FAIL | See BUG-005: same issue, no map validation |
| SVC-009 | Duplicate service name | Mar 18 | PASS | |
| SVC-010 | Create service as CLIENT | Mar 18 | PASS | |
| SVC-011 | Invalid logo URL | Mar 18 | PASS | |
| SVC-012 | Non-existent service by name | Mar 18 | PASS | |
| SEAT-001 | Add seat | Mar 18 | PASS | |
| SEAT-002 | Get seats | Mar 18 | PASS | |
| SEAT-003 | Update seat position | Mar 18 | PASS | |
| SEAT-004 | Delete seat | Mar 18 | PASS | |
| SEAT-005 | Duplicate label | Mar 18 | PASS | |
| SEAT-006 | Add seat as CLIENT | Mar 18 | PASS | |
| SEAT-007 | Add seat to other's service | Mar 18 | BLOCKED | Service ownership check not returning clear error |
| SEAT-008 | Update seat label | Mar 18 | PASS | |
| USER-001 | Get profile | Mar 19 | PASS | |
| USER-002 | Update full name | Mar 19 | PASS | |
| USER-003 | Update avatar | Mar 19 | PASS | |
| USER-004 | Invalid avatar URL | Mar 19 | PASS | |
| USER-005 | Get profile without auth | Mar 19 | PASS | |
| ADM-001 | List users with pagination | Mar 19 | PASS | |
| ADM-002 | List services | Mar 19 | PASS | |
| ADM-003 | List bookings | Mar 19 | PASS | |
| ADM-004 | Delete user (cascade) | Mar 19 | PASS | |
| ADM-005 | Delete service | Mar 19 | PASS | |
| ADM-006 | Bulk delete sessions | Mar 19 | PASS | |
| ADM-007 | Admin as CLIENT | Mar 19 | PASS | |
| ADM-008 | Admin as OWNER | Mar 19 | PASS | |
| ADM-009 | Default pagination | Mar 19 | PASS | |
| ADM-010 | Bulk delete users | Mar 19 | BLOCKED | Staging DB protection prevents bulk user deletion |
| UI-001 | Home page loads | Mar 20 | PASS | |
| UI-002 | Registration form | Mar 20 | PASS | |
| UI-003 | Login form | Mar 20 | PASS | |
| UI-004 | Email verification flow | Mar 20 | PASS | |
| UI-005 | Leaflet map renders | Mar 20 | FAIL | See BUG-006: map tiles fail to load on first render |
| UI-006 | Seat selection on map | Mar 20 | PASS | After map reload |
| UI-007 | Book selected seat | Mar 20 | PASS | |
| UI-008 | Booked seat indicator | Mar 20 | PASS | |
| UI-009 | My Bookings page | Mar 20 | PASS | |
| UI-010 | Profile page | Mar 20 | PASS | |
| UI-011 | Search and filter | Mar 20 | BLOCKED | Filter by category not implemented yet |
| UI-012 | Responsive design — mobile | Mar 20 | FAIL | See BUG-007: seat map overflows on mobile viewport |
| UI-013 | Navigation | Mar 20 | PASS | |
| UI-014 | 404 page | Mar 20 | PASS | |
| UI-015 | Deselect seat | Mar 20 | PASS | |
| UI-016 | Date/time updates URL params | Mar 20 | PASS | |
| UI-017 | Login form validation | Mar 20 | PASS | |
| SEC-001 | SQL injection in login | Mar 21 | PASS | Prisma ORM parameterizes queries |
| SEC-002 | XSS in service name | Mar 21 | FAIL | See BUG-008: service name rendered with dangerouslySetInnerHTML |
| SEC-003 | Access other user's bookings | Mar 21 | PASS | |
| SEC-004 | CORS | Mar 21 | PASS | |
| SEC-005 | Expired access token | Mar 21 | PASS | |
| SEC-006 | Role escalation | Mar 21 | PASS | |
| SEC-007 | Brute force verification code | Mar 21 | FAIL | See BUG-009: no rate limiting on verification endpoint |

### 5.3 Execution Metrics

| Metric | Count | Percentage |
|--------|-------|------------|
| Total test cases | 92 | 100% |
| Passed | 67 | 72.8% |
| Failed | 11 | 12.0% |
| Blocked | 6 | 6.5% |
| Not Executed | 8 | 8.7% |

---

## 6. Test Report

### 6.1 Executive Summary

Testing of the Mapiqo booking platform v1.0.0-rc.3 was conducted from March 15–23, 2026 on the staging environment. Out of 92 test cases executed, 67 passed (72.8%), 11 failed (12%), and 6 were blocked. Nine bugs were identified, including 2 critical (double booking race condition, XSS vulnerability), 3 high (expired code bypass, missing seat-service validation, missing publish guards), and 4 medium severity issues.

**The platform is NOT recommended for production release** without resolving the 2 critical and 3 high-severity bugs.

### 6.2 Test Metrics Dashboard

| Category | Total | Pass | Fail | Blocked | Pass Rate |
|----------|-------|------|------|---------|-----------|
| Auth | 22 | 17 | 2 | 2 | 77.3% |
| Booking | 18 | 15 | 2 | 0 | 83.3% |
| Services | 12 | 10 | 2 | 0 | 83.3% |
| Seats | 8 | 7 | 0 | 1 | 87.5% |
| Users | 5 | 5 | 0 | 0 | 100% |
| Admin | 10 | 9 | 0 | 1 | 90.0% |
| UI/E2E | 17 | 13 | 2 | 1 | 76.5% |
| Security | 7 | 5 | 2 | 0 | 71.4% |
| **Total** | **92** | **67** | **11** | **6** | **72.8%** |

### 6.3 Defect Summary

| Severity | Count | Status |
|----------|-------|--------|
| Critical (S1) | 2 | Open |
| High (S2) | 3 | Open |
| Medium (S3) | 3 | Open |
| Low (S4) | 1 | Open |
| **Total** | **9** | |

### 6.4 Recommendations

1. **MUST FIX before release:**
   - BUG-003: Double booking race condition — add DB-level locking or unique constraint on (seatId, dateTimeStart, dateTimeEnd)
   - BUG-008: XSS vulnerability — replace dangerouslySetInnerHTML with proper text rendering
   - BUG-002: Verification code TTL — add 10-minute expiration check
   - BUG-004: Cross-service seat validation — verify seat belongs to service before booking
   - BUG-005: Publish validation — require seats and map before allowing publish

2. **SHOULD FIX:**
   - BUG-006: Map tile loading — investigate lazy loading timing
   - BUG-007: Mobile seat map — add viewport scaling or horizontal scroll for map
   - BUG-009: Rate limiting — add throttle middleware on auth endpoints

3. **Environment setup:**
   - Configure Google/Facebook OAuth credentials in staging to unblock OAuth tests
   - Allow controlled bulk deletion in staging for admin test coverage

### 6.5 Go/No-Go Decision

**Decision: NO-GO**

Rationale: 2 critical bugs (double booking, XSS) and 3 high-severity bugs remain unresolved. The platform requires a patch cycle and re-test before production deployment.

**Recommended timeline:**
- Bug fixes: Mar 25–27
- Regression testing: Mar 28–29
- Release candidate v1.0.0-rc.4: Mar 30

---

## 7. Bug Reports

### BUG-001: Phone verification returns 500 when user has no profile

| Field | Value |
|-------|-------|
| **ID** | BUG-001 |
| **Severity** | Medium (S3) |
| **Priority** | P2 |
| **Module** | Auth |
| **Found in** | AUTH-006 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-15 |

**Description:**
When verifying a phone-registered user, the `verify-phone` endpoint attempts to create a session and access the profile. If the profile hasn't been created yet (phone registration flow doesn't always create one), the server returns 500 Internal Server Error instead of handling the missing profile gracefully.

**Steps to Reproduce:**
1. POST `/auth/client-phone-register` with `{"phoneNumber":"+380991234567"}`
2. POST `/auth/verify-phone?code=<valid-code>`
3. Observe 500 error

**Expected:** 200 OK, profile created automatically during verification
**Actual:** 500 Internal Server Error — `Cannot read properties of null (reading 'id')` in profile lookup

**Suggested Fix:** Add null check for profile in verification handler; create profile if it doesn't exist.

---

### BUG-002: Expired verification codes are accepted

| Field | Value |
|-------|-------|
| **ID** | BUG-002 |
| **Severity** | High (S2) |
| **Priority** | P1 |
| **Module** | Auth |
| **Found in** | AUTH-017 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-15 |

**Description:**
The email verification endpoint does not check the `createdAt` timestamp of the verification code against the 10-minute TTL. Codes generated days ago can still be used to verify accounts.

**Steps to Reproduce:**
1. Register user, note verification code
2. Wait > 10 minutes (or manually set `createdAt` to past)
3. POST `/auth/verify-email?code=<expired-code>`
4. Observe: verification succeeds

**Expected:** 400 Bad Request — code expired
**Actual:** 200 OK — account verified with expired code

**Suggested Fix:** Add TTL check: `if (Date.now() - code.createdAt > 10 * 60 * 1000) throw BadRequest('Code expired')`

---

### BUG-003: Race condition allows double booking on same seat

| Field | Value |
|-------|-------|
| **ID** | BUG-003 |
| **Severity** | Critical (S1) |
| **Priority** | P1 |
| **Module** | Booking |
| **Found in** | BOOK-005 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-16 |

**Description:**
When two concurrent POST `/bookings/create` requests are sent for the same seat and overlapping time, both succeed. The conflict check (SELECT) and insert (INSERT) are not atomic — there is no DB-level constraint or transaction isolation preventing this.

**Steps to Reproduce:**
1. Send 2 parallel POST `/bookings/create` requests with identical `seatId`, `date`, and overlapping `timeStart`/`timeEnd`
2. Both return 201 Created
3. GET `/bookings/unavailable` shows 2 overlapping bookings for same seat

**Expected:** Second request fails with 409 Conflict
**Actual:** Both requests succeed, creating conflicting bookings

**Impact:** Users see double-booked seats, real-world conflicts at venue

**Suggested Fix:** Use a database-level exclusion constraint (PostgreSQL `EXCLUDE USING gist`) on `(seatId, tsrange(dateTimeStart, dateTimeEnd))` or wrap conflict check + insert in a serializable transaction.

---

### BUG-004: Booking allows seat from different service

| Field | Value |
|-------|-------|
| **ID** | BUG-004 |
| **Severity** | High (S2) |
| **Priority** | P1 |
| **Module** | Booking |
| **Found in** | BOOK-008 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-16 |

**Description:**
The `/bookings/create` endpoint does not validate that the `seatId` actually belongs to the specified `serviceId`. A user can create a booking for Service A using a seat that belongs to Service B.

**Steps to Reproduce:**
1. Create Service A with seat "A-1" and Service B with seat "B-1"
2. POST `/bookings/create` with `serviceId=<ServiceA>`, `seatId=<SeatB-1-UUID>`
3. Booking created successfully

**Expected:** 400 Bad Request — seat does not belong to service
**Actual:** 201 Created — booking references mismatched service and seat

**Suggested Fix:** Add validation: `if (seat.serviceId !== dto.serviceId) throw BadRequest('Seat does not belong to this service')`

---

### BUG-005: Service can be published without seats or map

| Field | Value |
|-------|-------|
| **ID** | BUG-005 |
| **Severity** | High (S2) |
| **Priority** | P2 |
| **Module** | Services |
| **Found in** | SVC-007, SVC-008 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-18 |

**Description:**
The `/services/publish-service/:serviceId` endpoint does not check whether the service has at least one seat or a ServiceMap before changing status to APPROVED. Published services without seats or maps are visible to clients but are unusable for booking.

**Steps to Reproduce:**
1. Create service without adding seats or map
2. POST `/services/publish-service/<serviceId>`
3. Service status changes to APPROVED
4. Client sees empty booking page with no map/seats

**Expected:** 400 Bad Request — "Service must have at least one seat and a map to publish"
**Actual:** 200 OK — service published in broken state

**Suggested Fix:** Add pre-publish validation checking seat count > 0 and ServiceMap exists.

---

### BUG-006: Leaflet map tiles fail to load on first render

| Field | Value |
|-------|-------|
| **ID** | BUG-006 |
| **Severity** | Medium (S3) |
| **Priority** | P2 |
| **Module** | UI |
| **Found in** | UI-005 |
| **Status** | Open |
| **Environment** | Staging, Chrome 124 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-20 |

**Description:**
On the service booking page, the Leaflet map sometimes shows grey tiles on first load. Resizing the browser window or navigating away and back triggers proper tile loading. This appears to be a known Leaflet issue with React where `invalidateSize()` is not called after the container is rendered.

**Steps to Reproduce:**
1. Navigate directly to `/service-booking/GameZone?date=2026-04-01&timeStart=10:00&timeEnd=22:00`
2. Observe map area — grey tiles, no map visible
3. Resize window — map renders correctly

**Expected:** Map renders fully on first page load
**Actual:** Grey tiles until window resize

**Suggested Fix:** Call `map.invalidateSize()` in a `useEffect` after component mount, or use a `whenReady` callback.

---

### BUG-007: Seat map overflows viewport on mobile devices

| Field | Value |
|-------|-------|
| **ID** | BUG-007 |
| **Severity** | Medium (S3) |
| **Priority** | P3 |
| **Module** | UI |
| **Found in** | UI-012 |
| **Status** | Open |
| **Environment** | Staging, Chrome DevTools mobile (375x812) |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-20 |

**Description:**
On mobile viewports (≤ 480px width), the seat map image and seat markers overflow the container, causing horizontal scrolling on the entire page. The seat map container does not have `overflow: hidden` or responsive scaling.

**Steps to Reproduce:**
1. Set viewport to 375x812 (iPhone 12)
2. Navigate to booking page for a service with many seats
3. Observe horizontal scroll on entire page

**Expected:** Map scales to fit viewport or scrolls independently
**Actual:** Map overflows, causing full-page horizontal scroll

**Suggested Fix:** Add `overflow: auto` to map container and scale seat coordinates relative to container width.

---

### BUG-008: Stored XSS via service name

| Field | Value |
|-------|-------|
| **ID** | BUG-008 |
| **Severity** | Critical (S1) |
| **Priority** | P1 |
| **Module** | Security |
| **Found in** | SEC-002 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-21 |

**Description:**
An OWNER can create a service with a name containing malicious HTML/JavaScript. When the service is displayed on the public listing or booking page, the script executes in other users' browsers. The frontend uses `dangerouslySetInnerHTML` or unescaped rendering for the service name.

**Steps to Reproduce:**
1. As OWNER, POST `/services/create-service` with `name: "<img src=x onerror=alert(document.cookie)>"`
2. Publish the service
3. As CLIENT, navigate to services list
4. Alert box executes showing cookies

**Expected:** HTML entities escaped, displayed as plain text
**Actual:** Script executes in client's browser — stored XSS

**Impact:** Session hijacking, cookie theft, phishing via injected content

**Suggested Fix:** Sanitize service name on input (backend) and ensure React's default JSX escaping is used (remove any dangerouslySetInnerHTML usage for user-generated content).

---

### BUG-009: No rate limiting on verification code endpoint

| Field | Value |
|-------|-------|
| **ID** | BUG-009 |
| **Severity** | Low (S4) |
| **Priority** | P3 |
| **Module** | Security |
| **Found in** | SEC-007 |
| **Status** | Open |
| **Environment** | Staging, v1.0.0-rc.3 |
| **Reporter** | Vladyslav Strelbytskyi |
| **Date** | 2026-03-21 |

**Description:**
The `/auth/verify-email` and `/auth/verify-phone` endpoints do not have rate limiting. An attacker can brute-force the 6-digit verification code (1,000,000 combinations) with automated requests. At ~100 req/s, all combinations could be tried in under 3 hours.

**Steps to Reproduce:**
1. Register a user, note that code is 6-digit numeric
2. Send 100 rapid POST `/auth/verify-email?code=<random>` requests
3. No throttling or lockout observed

**Expected:** After 5–10 failed attempts, requests are throttled or account is temporarily locked
**Actual:** All 100 requests processed without restriction

**Suggested Fix:** Add `@nestjs/throttler` with configuration: max 5 attempts per 15 minutes per IP/user. Also consider increasing code length or adding alphanumeric characters.

---

## 8. Requirements Traceability Matrix

This matrix maps business requirements to test cases, ensuring complete coverage.

| Req ID | Requirement | Test Cases | Coverage |
|--------|-------------|------------|----------|
| REQ-001 | Client can register via email | AUTH-001, AUTH-013, AUTH-014, AUTH-019, UI-002 | Full |
| REQ-002 | Owner can register via email | AUTH-002 | Full |
| REQ-003 | Client can register via phone | AUTH-003 | Full |
| REQ-004 | User can verify email with 6-digit code | AUTH-005, AUTH-017, AUTH-018, UI-004 | Full |
| REQ-005 | User can verify phone with code | AUTH-006 | Full |
| REQ-006 | User can log in with credentials | AUTH-004, AUTH-015, AUTH-016, UI-003 | Full |
| REQ-007 | User can log in via Google OAuth | AUTH-009, AUTH-010 | Partial (blocked) |
| REQ-008 | User can log in via Facebook OAuth | AUTH-011, AUTH-012 | Partial (blocked) |
| REQ-009 | Token refresh mechanism | AUTH-007, AUTH-022, SEC-005 | Full |
| REQ-010 | User can log out | AUTH-008 | Full |
| REQ-011 | Role-based access control | AUTH-020, AUTH-021, BOOK-014, BOOK-015, SVC-010, SEAT-006, SEAT-007, ADM-007, ADM-008, SEC-006 | Full |
| REQ-012 | Client can browse approved services | SVC-002, SVC-003, SVC-012, UI-001, UI-011 | Full |
| REQ-013 | Owner can create and manage services | SVC-001, SVC-004, SVC-005, SVC-006, SVC-007, SVC-008, SVC-009 | Full |
| REQ-014 | Owner can manage seats on map | SEAT-001, SEAT-002, SEAT-003, SEAT-004, SEAT-005, SEAT-008 | Full |
| REQ-015 | Client can view seat availability | BOOK-002, BOOK-013, UI-005, UI-008 | Full |
| REQ-016 | Client can book a seat | BOOK-001, BOOK-005, BOOK-006, BOOK-009, BOOK-010, BOOK-011, UI-006, UI-007 | Full |
| REQ-017 | Booking conflict prevention | BOOK-005, BOOK-008, BOOK-012, BOOK-018 | Full |
| REQ-018 | Client can view own bookings | BOOK-003, UI-009 | Full |
| REQ-019 | Owner/Admin can cancel bookings | BOOK-004, BOOK-014 | Full |
| REQ-020 | User can view and edit profile | USER-001, USER-002, USER-003, USER-004, USER-005, UI-010 | Full |
| REQ-021 | Super Admin can manage all entities | ADM-001 to ADM-010 | Full |
| REQ-022 | Interactive map with seat selection | UI-005, UI-006, UI-007, UI-008, UI-015, UI-016 | Full |
| REQ-023 | Responsive design | UI-012 | Full |
| REQ-024 | Security — no injection vulnerabilities | SEC-001, SEC-002 | Full |
| REQ-025 | Security — proper authentication | SEC-003, SEC-004, SEC-005, SEC-006, SEC-007 | Full |

**Coverage Summary:** 25/25 requirements mapped (100%). 23 fully covered, 2 partially covered (OAuth — blocked by environment).

---

## 9. Test Data

### 9.1 Test Users

| # | Email / Phone | Password | Role | Verified | Purpose |
|---|---------------|----------|------|----------|---------|
| 1 | client1@test.mapiqo.com | TestPass123 | CLIENT | Yes | General client testing |
| 2 | client2@test.mapiqo.com | TestPass123 | CLIENT | Yes | Booking conflict testing |
| 3 | unverified@test.mapiqo.com | TestPass123 | CLIENT | No | Verification flow testing |
| 4 | owner1@test.mapiqo.com | OwnerPass123 | OWNER | Yes | Service/seat management |
| 5 | owner2@test.mapiqo.com | OwnerPass123 | OWNER | Yes | Cross-owner access testing |
| 6 | admin@test.mapiqo.com | AdminPass123 | MAPIQO_ADMIN | Yes | Admin panel testing |
| 7 | +380991000001 | — | CLIENT | Yes | Phone auth testing |
| 8 | +380991000002 | — | CLIENT | No | Phone verification testing |

### 9.2 Test Services

| # | Name | Category | Address | Status | Owner | Open–Close | Seats |
|---|------|----------|---------|--------|-------|------------|-------|
| 1 | GameZone | gaming | Kyiv, Khreshchatyk 10 | APPROVED | owner1 | 10:00–22:00 | A-1, A-2, A-3, B-1, B-2 |
| 2 | CyberArena | gaming | Lviv, Svobody Ave 5 | APPROVED | owner1 | 09:00–23:00 | PC-1, PC-2, PC-3, PC-4 |
| 3 | Bella Vista | restaurant | Kyiv, Podil St 22 | APPROVED | owner2 | 11:00–00:00 | T-1, T-2, T-3, T-4, T-5, T-6 |
| 4 | Draft Service | coworking | Odesa, Derybasivska 1 | PENDING | owner1 | 08:00–20:00 | — |
| 5 | EmptyVenue | events | Dnipro, Central 15 | PENDING | owner2 | 10:00–18:00 | — |

### 9.3 Test Bookings (Pre-seeded)

| # | Service | Seat | Date | Time | User | Purpose |
|---|---------|------|------|------|------|---------|
| 1 | GameZone | A-1 | 2026-04-01 | 14:00–15:00 | client1 | Conflict testing |
| 2 | GameZone | A-2 | 2026-04-01 | 10:00–12:00 | client2 | Availability check |
| 3 | CyberArena | PC-1 | 2026-04-01 | 15:00–17:00 | client1 | My bookings list |
| 4 | Bella Vista | T-3 | 2026-04-02 | 19:00–21:00 | client2 | Cross-service testing |

### 9.4 Test Verification Codes

| User | Code | Created At | Purpose |
|------|------|------------|---------|
| unverified@test.mapiqo.com | 123456 | Current time | Valid verification |
| +380991000002 | 654321 | Current time | Phone verification |
| expired@test.mapiqo.com | 111111 | 2026-03-01 00:00 | Expired code testing |

---

## 10. API Response Codes Reference

### 10.1 Success Responses

| Code | Meaning | Used In |
|------|---------|---------|
| 200 OK | Request successful | GET endpoints, login, verify, update, delete |
| 201 Created | Resource created | POST `/bookings/create` |
| 302 Found | OAuth redirect | Google/Facebook OAuth flows |

### 10.2 Client Error Responses

| Code | Meaning | Trigger |
|------|---------|---------|
| 400 Bad Request | Validation failure | Invalid email format, short password, invalid date/time format, missing required fields, booking in the past, outside service hours |
| 401 Unauthorized | Authentication required or failed | Missing/invalid/expired JWT token, wrong password, invalid refresh token |
| 403 Forbidden | Insufficient permissions | CLIENT accessing OWNER endpoints, OWNER accessing MAPIQO_ADMIN endpoints |
| 404 Not Found | Resource not found | Non-existent service name, invalid seat/booking/user ID |
| 409 Conflict | Duplicate or conflict | Duplicate email, duplicate service name, duplicate seat label, booking time overlap |

### 10.3 Server Error Responses

| Code | Meaning | Known Triggers |
|------|---------|----------------|
| 500 Internal Server Error | Unhandled exception | BUG-001 (missing profile on phone verify) |

### 10.4 Endpoint Response Map

| Endpoint | 200 | 201 | 302 | 400 | 401 | 403 | 404 | 409 |
|----------|-----|-----|-----|-----|-----|-----|-----|-----|
| POST `/auth/client-email-register` | ✓ | | | ✓ | | | | ✓ |
| POST `/auth/login` | ✓ | | | ✓ | ✓ | | | |
| POST `/auth/verify-email` | ✓ | | | ✓ | | | | |
| GET `/auth/refresh-token` | ✓ | | | | ✓ | | | |
| POST `/auth/logout` | ✓ | | | | ✓ | | | |
| GET `/auth/google/login` | | | ✓ | | | | | |
| POST `/bookings/create` | | ✓ | | ✓ | ✓ | | ✓ | ✓ |
| GET `/bookings/my` | ✓ | | | | ✓ | | | |
| GET `/bookings/unavailable` | ✓ | | | ✓ | | | | |
| DELETE `/bookings/remove/:id` | ✓ | | | | ✓ | ✓ | ✓ | |
| GET `/services/` | ✓ | | | | | | | |
| GET `/services/:name` | ✓ | | | | | | ✓ | |
| POST `/services/create-service` | ✓ | | | ✓ | ✓ | ✓ | | ✓ |
| POST `/services/publish-service/:id` | ✓ | | | ✓ | ✓ | ✓ | ✓ | |
| POST `/seats/add-seat/:id` | ✓ | | | ✓ | ✓ | ✓ | | ✓ |
| GET `/seats/:serviceId` | ✓ | | | | | | ✓ | |
| GET `/users/me` | ✓ | | | | ✓ | | | |
| PUT `/users/update-profile` | ✓ | | | ✓ | ✓ | | | |
| GET `/super/*` | ✓ | | | | ✓ | ✓ | | |
| DELETE `/super/*` | ✓ | | | | ✓ | ✓ | ✓ | |

---

## 11. Performance Test Results (Simulated)

### 11.1 Test Configuration

| Parameter | Value |
|-----------|-------|
| Tool | k6 (Grafana) |
| Duration | 5 minutes per scenario |
| Virtual Users | 50 concurrent |
| Environment | Staging (2 vCPU, 4GB RAM, PostgreSQL) |
| Date | 2026-03-22 |

### 11.2 API Response Time Results

| Endpoint | Method | Avg (ms) | P50 (ms) | P95 (ms) | P99 (ms) | Max (ms) | Status |
|----------|--------|----------|----------|----------|----------|----------|--------|
| `/auth/login` | POST | 145 | 120 | 310 | 480 | 620 | PASS |
| `/auth/client-email-register` | POST | 210 | 180 | 420 | 580 | 750 | PASS |
| `/services/` | GET | 45 | 35 | 95 | 140 | 210 | PASS |
| `/services/:name` | GET | 62 | 50 | 130 | 195 | 280 | PASS |
| `/seats/:serviceId` | GET | 28 | 22 | 55 | 85 | 120 | PASS |
| `/bookings/unavailable` | GET | 78 | 65 | 160 | 240 | 350 | PASS |
| `/bookings/create` | POST | 185 | 155 | 380 | 520 | 710 | PASS |
| `/bookings/my` | GET | 92 | 75 | 190 | 290 | 410 | PASS |
| `/users/me` | GET | 35 | 28 | 70 | 110 | 160 | PASS |
| `/super/users` | GET | 110 | 90 | 230 | 350 | 480 | PASS |

**Threshold:** P95 < 500ms — All endpoints pass.

### 11.3 Throughput

| Scenario | Requests/sec | Error Rate | Notes |
|----------|-------------|------------|-------|
| Browse services (50 VUs) | 320 rps | 0% | Cached after first hit |
| Check availability (50 VUs) | 180 rps | 0% | Index on composite key helps |
| Create booking (50 VUs) | 85 rps | 2.3% | Errors from conflict race condition (BUG-003) |
| Login flow (50 VUs) | 95 rps | 0.1% | Argon2 hashing is CPU-bound |
| Mixed workload (50 VUs) | 210 rps | 0.8% | Realistic usage pattern |

### 11.4 Database Query Performance

| Query | Avg (ms) | Notes |
|-------|----------|-------|
| Find user by email | 2.1 | Unique index |
| Find service by name | 3.4 | No index — consider adding |
| Find bookings by seatId + date range | 4.8 | Composite index exists |
| Find all approved services | 8.2 | Index on status |
| Delete user cascade | 45.3 | Transaction with multiple deletes |

### 11.5 Performance Recommendations

1. **Add index on `Service.name`** — currently no index; used in public lookup (`GET /services/:name`)
2. **Connection pooling** — configure PgBouncer for production (currently direct connections)
3. **Cache approved services list** — high-traffic endpoint, data changes infrequently; use Redis or in-memory cache with 60s TTL
4. **Argon2 tuning** — login P95 is 310ms; consider adjusting memory/iterations for better throughput while maintaining security

---

## 12. Test Artifacts

All test artifacts are stored in the project repository under `documentation/` and `tests/` directories.

| # | Artifact | Location / Tool | Description |
|---|----------|----------------|-------------|
| 1 | **Postman Collection** | `tests/postman/Mapiqo.postman_collection.json` | 60+ API requests covering all endpoints (auth, services, bookings, seats, admin) |
| 2 | **Postman Environment** | `tests/postman/Mapiqo.postman_environment.json` | Environment variables for local/staging (BASE_URL, tokens, test user credentials) |
| 3 | **Playwright HTML Report** | `tests/e2e/playwright-report/index.html` | Visual report with screenshots, traces, and step-by-step execution for all E2E tests |
| 4 | **Playwright Test Suite** | `tests/e2e/specs/` | 18 E2E test files covering critical user flows (login, booking, service management, admin) |
| 5 | **Jest/Vitest Coverage Report** | `coverage/lcov-report/index.html` | Code coverage report — statements, branches, functions, lines per module |
| 6 | **k6 Performance Scripts** | `tests/performance/k6/` | Load test scripts for booking flow, auth endpoints, service listing |
| 7 | **k6 Performance Reports** | `tests/performance/k6/reports/` | JSON + HTML summary reports with P95/P99 latencies, throughput, error rates |
| 8 | **OWASP ZAP Security Report** | `tests/security/zap-report.html` | Automated security scan results — XSS, injection, auth bypass, headers analysis |
| 9 | **Lighthouse Reports** | `tests/lighthouse/` | Performance, accessibility, SEO, best practices scores for key pages |
| 10 | **Bug Screenshots** | `documentation/bugs/screenshots/` | Visual evidence for all reported bugs (BUG-001 through BUG-009) |
| 11 | **Screen Recordings** | `documentation/bugs/recordings/` | Video reproductions for complex bugs (race conditions, UI glitches) |
| 12 | **This Document** | `documentation/test-documentation.md` | Consolidated test plan, cases, execution results, defect log, and reports |

### How to Run

```bash
# API Tests (Postman/Newman)
npx newman run tests/postman/Mapiqo.postman_collection.json \
  -e tests/postman/Mapiqo.postman_environment.json \
  --reporters cli,htmlextra

# E2E Tests (Playwright)
cd tests/e2e && npx playwright test --reporter=html

# Unit/Integration Tests with Coverage
npm run test -- --coverage

# Performance Tests (k6)
k6 run tests/performance/k6/booking-load.js --out json=reports/results.json

# Security Scan (OWASP ZAP)
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t http://localhost:3000 -r zap-report.html

# Lighthouse
npx lighthouse http://localhost:3000 --output html --output-path tests/lighthouse/report.html
```

---

## 13. Risk & Mitigation Table

| ID | Risk | Severity | Probability | Related Bug | Mitigation | Status |
|----|------|----------|-------------|-------------|------------|--------|
| R-01 | **Race condition: double booking** — concurrent requests for the same seat/time slot can both succeed, creating overlapping bookings | Critical | High | BUG-003 | Implement database-level unique constraint on (seat_id, date, time_range) with `EXCLUDE USING gist` or pessimistic locking via `SELECT ... FOR UPDATE` | Open |
| R-02 | **Stored XSS via service description** — HTML/script injection in service name/description fields is rendered unescaped in client UI | Critical | High | BUG-008 | Sanitize all user inputs server-side (DOMPurify or sanitize-html); apply CSP headers; escape output in React (dangerouslySetInnerHTML audit) | Open |
| R-03 | **Service published without seats/map** — owners can publish a service that has no seats or floor map configured, resulting in unusable booking page for clients | High | High | BUG-005 | Add backend validation: reject publish if `seats.length === 0` or `serviceMap` is null; add frontend guard with user-facing error message | In Progress |
| R-04 | **No rate limiting on auth endpoints** — login and registration endpoints accept unlimited requests, enabling brute-force and credential stuffing attacks | High | Medium | — | Implement rate limiting middleware (e.g., `@nestjs/throttler`) on `/auth/login`, `/auth/register`, `/auth/verify-code` — max 5 attempts per minute per IP | Open |
| R-05 | **Flaky E2E tests due to Leaflet map rendering** — map tiles load asynchronously in headless browser, causing intermittent test failures on seat placement and map interaction tests | Medium | High | — | Use `page.waitForLoadState('networkidle')` before map assertions; add retry logic with `expect.toPass()`; mock tile server in CI environment | In Progress |
| R-06 | **Test data leakage between test suites** — shared database state causes test ordering dependencies and false positives/negatives when tests run in parallel | Medium | Medium | — | Wrap each test in a database transaction with rollback; use unique test data factories with random suffixes; run `TRUNCATE` in `beforeAll` hooks | In Progress |
| R-07 | **Mobile usability issues** — booking flow and service management pages have layout/overflow issues on screens < 375px; touch targets below 44px minimum | Medium | High | BUG-007 | Audit all pages with Chrome DevTools device emulation; fix CSS breakpoints; ensure minimum 44×44px touch targets per WCAG 2.5.5 | In Progress |

### Risk Matrix Summary

|  | Low Probability | Medium Probability | High Probability |
|--|-----------------|-------------------|-----------------|
| **Critical** | — | — | R-01, R-02 |
| **High** | — | R-04 | R-03 |
| **Medium** | — | R-06 | R-05, R-07 |

---

## 14. Glossary

| Term | Definition |
|------|-----------|
| **Client** | End user who searches for venues and makes bookings (role: CLIENT) |
| **Owner** | Business user who creates and manages services/venues (role: OWNER) |
| **MAPIQO_ADMIN** | Super administrator with full access to all entities and management operations |
| **Service** | A venue registered on the platform (e.g., gaming club, restaurant, event space) |
| **Seat** | A bookable unit within a service, positioned on the venue's floor map (x, y coordinates) |
| **Booking** | A reservation of a specific seat for a time range on a given date |
| **ServiceMap** | Floor plan image with geo-coordinates (Leaflet map) and center position for a service |
| **ServiceAvailability** | Operating hours for a service on a specific date (open/close time) |
| **Verification Code** | 6-digit numeric code sent via email/SMS for account verification; expires after 10 minutes |
| **Session** | An authenticated user session stored in DB with hashed refresh token; used for token refresh |
| **Provider** | Authentication method: `credentials` (email/password), `google`, `facebook`, or `phone` |
| **Publish** | Action of changing a service status from PENDING to APPROVED, making it visible to clients |
| **Smoke Test** | Quick check of critical path functionality to verify system is operational |
| **Regression Test** | Re-execution of tests after bug fixes to ensure no new issues were introduced |
| **P95 / P99** | 95th / 99th percentile response time — measures worst-case latency for most users |
| **VU** | Virtual User — simulated concurrent user in performance testing |

---

## Appendix A: Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-10 | Vladyslav Strelbytskyi | Initial test strategy and plan |
| 1.1 | 2026-03-14 | Vladyslav Strelbytskyi | Test cases finalized (92 cases) |
| 1.2 | 2026-03-20 | Vladyslav Strelbytskyi | UI/E2E test cases added |
| 1.3 | 2026-03-22 | Vladyslav Strelbytskyi | Performance test results added |
| 1.4 | 2026-03-24 | Vladyslav Strelbytskyi | Execution results, bug reports, final report |
| 1.5 | 2026-03-25 | Vladyslav Strelbytskyi | Added Test Artifacts (Section 12), Risk & Mitigation Table (Section 13) |

