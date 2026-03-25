# Frontend (FinSync AI)

This folder contains the React + TypeScript client app for the FinSync AI Loan Negotiation platform.

For full project setup (backend + frontend + architecture docs), see the root [`README.md`](../README.md).

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Start the Vite dev server:

```bash
npm run dev
```

3. Open the app at:

- `http://localhost:5173`

## Scripts

- `npm run dev` — Start frontend dev server
- `npm run dev:server` — Start local Node helper server (if needed)
- `npm run dev:all` — Start helper server + frontend together
- `npm run build` — Production build
- `npm run preview` — Preview built app
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest

## Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- TanStack Query

## Notes

- In development, API calls use relative paths and are expected to resolve via local backend/proxy setup.
- In production mode, the app uses the configured hosted backend base URL defined in `src/lib/api.ts`.
