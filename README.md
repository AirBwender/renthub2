# RentHub – MVP

Cross-platform property management app (React Native + Expo) for landlords, tenants, and property managers. UI/UX inspired by Airbnb.

## Backend (modular)

The app uses a **backend-agnostic API**: all data and auth go through the `IRentHubApi` interface. You can switch backends without changing screens or business logic.

- **Firebase (default)** – Firestore, Storage, mock OTP. Set in `src/config/backend.ts`: `BACKEND: 'firebase'`.
- **Prisma + PostgreSQL** – REST API. Set `BACKEND: 'prisma'` and `EXPO_PUBLIC_API_URL` to your API base. Implement the endpoints described in **`src/api/PRISMA_API.md`**.

API is initialized in `App.tsx`; the rest of the app uses `getApi()` from `src/api/instance.ts`.

## Run

```bash
cd RentHub
npm install
npx expo start
```

Configure Firebase in `src/services/firebaseConfig.ts` when using the Firebase backend.

## Structure

- `src/api/` – `IRentHubApi`, `getApi`/`setApi`, Firebase and Prisma adapters
- `src/config/backend.ts` – backend selection and Prisma API base URL
- `src/services/` – Firebase-specific implementations (used only by the Firebase adapter)
- `src/screens/`, `src/navigation/`, `src/state/` – UI and state (backend-agnostic)
