# Prisma + PostgreSQL REST API Contract

When you switch RentHub to `BACKEND: 'prisma'` in `src/config/backend.ts`, the app will call the following endpoints. Implement them with Express/Fastify + Prisma + PostgreSQL (or any REST server).

Base URL: `EXPO_PUBLIC_API_URL` (e.g. `https://api.yourapp.com/api`).

## Auth

- `POST /auth/otp/send` — Body: `{ phone }`. Send OTP (e.g. Twilio).
- `POST /auth/otp/verify` — Body: `{ phone, otp }`. Response: `{ valid: boolean }`.
- `POST /auth/sign-in` — Body: `{ phone, role }`. Response: `User`.
- `POST /auth/onboarding` — Body: `{ phone, fullName, email, role }`. Response: `User`. Persist user and return; client stores session.
- `GET /auth/me` — Response: `User | null` (current user from session/JWT).
- `GET /auth/token` — Response: `{ token: string | null }`.
- `POST /auth/sign-out` — Clear session.

## Users

- `GET /users/:userId` — Response: `User | null`.
- `PUT /users/:userId` — Body: `User`. Upsert user.

## Landlord–Manager Links

- `POST /landlord-manager-links` — Body: `LandlordManagerLink`.
- `GET /landlord-manager-links?landlordId=...` — Response: `LandlordManagerLink[]`.
- `GET /landlord-manager-links?managerId=...` — Response: `LandlordManagerLink[]`.
- `GET /landlord-manager-links?managerEmail=...` — Response: `LandlordManagerLink[]`.
- `PATCH /landlord-manager-links/:linkId` — Body: `{ managerId }`.

## Properties (scoped by landlordId)

- `POST /landlords/:landlordId/properties` — Body: `Property` (dates as ISO strings).
- `GET /landlords/:landlordId/properties` — Response: `Property[]`.
- `PATCH /landlords/:landlordId/properties/:propertyId` — Body: `Partial<Property>`.

## Tenants

- `POST /landlords/:landlordId/tenants` — Body: `Tenant`.
- `GET /landlords/:landlordId/tenants` — Response: `Tenant[]`.
- `GET /landlords/:landlordId/properties/:propertyId/tenants` — Response: `Tenant[]`.
- `GET /landlords/:landlordId/tenants/:tenantId` — Response: `Tenant | null`.
- `PATCH /landlords/:landlordId/tenants/:tenantId` — Body: `Partial<Tenant>`.

## Payments

- `POST /landlords/:landlordId/payments` — Body: `Payment` (dates as ISO strings).
- `GET /landlords/:landlordId/payments` — Response: `Payment[]`.
- `GET /landlords/:landlordId/payments?tenantId=...` — Response: `Payment[]`.
- `GET /landlords/:landlordId/payments/:paymentId` — Response: `Payment | null`.
- `PATCH /landlords/:landlordId/payments/:paymentId` — Body: `Partial<Payment>`.

## Messages

- `POST /landlords/:landlordId/messages` — Body: `Message` (timestamp as ISO string).
- `GET /landlords/:landlordId/messages` — Response: `Message[]`.
- `GET /landlords/:landlordId/messages?threadId=...` — Response: `Message[]`.

Real-time: the app uses `subscribeToThread`; with REST you can add a WebSocket endpoint (e.g. `WS /landlords/:landlordId/threads/:threadId`) or the adapter can poll; the stub returns a no-op unsubscribe.

## Storage (agreements, receipts)

- `POST /landlords/:landlordId/agreements/:tenantId` — Multipart form with `file`. Response: `{ url: string }` (public or signed URL).
- `POST /landlords/:landlordId/receipts/:paymentId` — Multipart form with `file`. Response: `{ url: string }`.

Use Prisma for metadata; store files in S3/Cloud Storage and save the URL in your DB.

## Data isolation

- All landlord-scoped routes must enforce that the authenticated user is the landlord (or an assigned manager). Use middleware to resolve JWT/session to `User` and check `user.role` and `user.id` (or manager links) before returning data.
