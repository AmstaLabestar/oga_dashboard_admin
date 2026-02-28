# Dashboard Mobile (Expo + React Native)

Base admin mobile app with:

- mockable auth flow (`/admin/login`, `/admin/refresh`, `/protected`)
- centralized API client with interceptors
- secure token storage via `expo-secure-store`
- Zustand stores and production-ready navigation guards

## Quick Start

```bash
npm install
npx expo start
```

## Environment

Create `.env` from `.env.example`:

```bash
EXPO_PUBLIC_API_URL=https://api.example.com
EXPO_PUBLIC_USE_MOCK_API=true
```

## Quality Checks

```bash
npx tsc --noEmit
npx expo-doctor
```

## EAS Build

```bash
eas build --platform android --profile preview
eas build --platform ios --profile preview

eas build --platform android --profile production
eas build --platform ios --profile production
```

## CI

GitHub Actions pipeline is defined in `.github/workflows/mobile-ci.yml`.
It runs:

- dependency install (`npm ci`)
- typecheck (`npx tsc --noEmit`)
- Expo health checks (`npx expo-doctor`)
