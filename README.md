# CraftLoom

**CraftLoom** is a self-contained Next.js monorepo for an English-language handcrafted goods marketplace, connecting independent artisans with buyers looking for authentic, small-batch creations.

Out of the box, `npm run dev` runs **100% inside Next.js** (no Docker or external backend server required) via Next.js Route Handlers for GraphQL (`/api/graphql`) and local photo uploads (`/api/upload`). An optional NestJS + MongoDB GraphQL workspace (`apps/api`) is also included in the monorepo.

## Tech Stack

- **Monorepo**: npm workspaces (`apps/web`, `apps/api`, `packages/shared`)
- **Web & Built-in API (`apps/web`)**: Next.js (App Router, TypeScript), Tailwind CSS, Apollo Client, Route Handlers (`/api/graphql`, `/api/upload`)
- **Optional External API (`apps/api`)**: NestJS, MongoDB (Mongoose), GraphQL (Apollo Server), JWT Authentication
- **Testing**: Jest (unit tests for Next.js routes/stores & NestJS services) + Playwright (End-to-End browser tests)

## Features

- **Zero-Docker Quick Start**: Run everything with a single `npm run dev` on `http://localhost:3000`.
- **Self-Contained Photo Upload (`/api/upload`)**: Upload product photos directly from `/create`; files are validated and stored in a temporary local directory + memory and served via `/api/upload/[filename]`.
- **Built-in GraphQL Route Handler (`/api/graphql`)**: Seeds 3 artisan studios, 6 handcrafted products, and a demo artisan account in memory.
- **One-Click Demo Mode & Auth**: Instant demo artisan sign-in (`Elena Vance · Hearthstone Ceramics`) alongside standard email/password registration and login.
- **Craft Listing Creation Form (`/create`)**: Upload a studio photo and publish new handcrafted pieces live.

## Getting Started (Next.js Standalone — Recommended)

### 1. Install dependencies

```bash
npm install
```

### 2. Build the shared package and start Next.js

```bash
npm run build --workspace=@craftloom/shared
npm run dev
```

- **Storefront**: http://localhost:3000
- **Create Listing & Photo Upload**: http://localhost:3000/create
- **Login / Demo Mode**: http://localhost:3000/login
- **Built-in GraphQL Endpoint**: http://localhost:3000/api/graphql

*(Optional)* To run the separate NestJS + MongoDB backend alongside Next.js, set `NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql` in `apps/web/.env.local`, start MongoDB with `npm run db:up`, and run `npm run dev:fullstack`.

## Testing

### Unit Tests (Jest)

```bash
npm test
```

### End-to-End Tests (Playwright)

```bash
npx playwright install chromium
npm run test:e2e
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start self-contained Next.js app (including `/api/graphql` & `/api/upload`) |
| `npm run dev:fullstack` | Start both NestJS API and Next.js Web concurrently |
| `npm run build` | Build `shared`, `api`, and `web` |
| `npm test` | Run Jest unit tests for `@craftloom/web` and `@craftloom/api` |
| `npm run test:e2e` | Run Playwright E2E tests |

## License

Licensed under the [MIT License](./LICENSE).
