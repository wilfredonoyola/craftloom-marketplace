# CraftLoom

**CraftLoom** is a full-stack monorepo for an English-language handcrafted goods marketplace, connecting independent artisans with buyers looking for authentic, small-batch creations.

## Tech Stack

- **Monorepo**: npm workspaces (`apps/api`, `apps/web`, `packages/shared`)
- **Backend (`apps/api`)**: NestJS, MongoDB (Mongoose), GraphQL (Apollo Server, code-first), JWT Authentication
- **Frontend (`apps/web`)**: Next.js (App Router, TypeScript), Tailwind CSS, Apollo Client
- **Testing**: Jest (API unit tests) & Playwright (End-to-End browser tests)
- **Database**: MongoDB (Docker Compose or local MongoDB service)

## Features

- **Curated Marketplace**: Browse featured crafts, filter by discipline (`Ceramics`, `Textiles`, `Woodwork`, etc.), search by keyword/material, and view artisan workshops.
- **One-Click Demo Mode & Auth**: Instant demo artisan sign-in (`Elena Vance · Hearthstone Ceramics`) alongside standard email/password registration and login backed by JWT.
- **Craft Listing Creation Form (`/create`)**: Simple authenticated form to publish new handcrafted products straight to MongoDB via GraphQL.
- **Auto-Seeding**: Seeds 3 artisan studios, 6 handcrafted products, and a demo artisan account on startup when empty.

## Project Structure

```text
.
├── apps/
│   ├── api/                 # NestJS + Mongoose + GraphQL API
│   └── web/                 # Next.js + Tailwind + Apollo Client storefront
├── packages/
│   └── shared/              # Shared domain enums, categories, and metadata
├── e2e/                     # Playwright end-to-end test suite
├── docker-compose.yml       # Local MongoDB service
├── playwright.config.ts     # Playwright configuration
└── package.json             # Workspace scripts
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### 3. Start MongoDB

Using Docker Compose:

```bash
npm run db:up
```

Or using a local MongoDB instance listening on `mongodb://localhost:27017/craftloom`.

### 4. Build the shared package and start both apps

```bash
npm run build --workspace=@craftloom/shared
npm run dev
```

- **Storefront**: http://localhost:3000
- **Create Listing**: http://localhost:3000/create
- **Login / Demo Mode**: http://localhost:3000/login
- **GraphQL / GraphiQL**: http://localhost:4000/graphql

## Testing

### Unit Tests (Jest)

```bash
npm test
```

### End-to-End Tests (Playwright)

Install Playwright browsers once:

```bash
npx playwright install chromium
```

Run the full E2E suite:

```bash
npm run test:e2e
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run both NestJS API and Next.js Web concurrently |
| `npm run build` | Build `shared`, `api`, and `web` |
| `npm test` | Run Jest unit tests for `@craftloom/api` |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run db:up` | Start MongoDB via Docker Compose |
| `npm run db:down` | Stop MongoDB container |

## License

Licensed under the [MIT License](./LICENSE).
