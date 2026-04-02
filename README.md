# MVP E-Commerce System

A minimal viable product (MVP) e-commerce system with admin backend and customer storefront.

## Tech Stack

- **Frontend/Server**: Next.js (App Router) + React + TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (via jose)
- **Password Hashing**: bcrypt
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js 22+
- Docker & Docker Compose (for PostgreSQL)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy the example env file and adjust as needed:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `INITIAL_ADMIN_EMAIL` | Email for the initial super admin |
| `INITIAL_ADMIN_PASSWORD` | Password for the initial super admin |
| `APP_ENV` | Environment: `development`, `staging`, `production` |
| `DEBUG` | Enable debug mode: `true` / `false` |

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Run database migration

```bash
npx prisma migrate dev
```

### 5. Seed the initial admin

```bash
npx prisma db seed
```

### 6. Start the development server

```bash
npm run dev
```

Open http://localhost:3000

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | changeme123 |

Customers can self-register at `/register`.

## Project Structure

```
src/
  app/
    api/              # API routes
      admin/          # Admin-only APIs (login, products, orders)
      auth/           # Customer auth (register, login, logout, session)
      orders/         # Customer order APIs
      products/       # Public product APIs
    admin/            # Admin UI pages
    login/            # Customer login page
    register/         # Customer registration page
    orders/           # Customer order pages
    products/         # Product listing & detail pages
  components/         # Shared UI components
  lib/                # Utilities (prisma client, auth helpers)
  generated/          # Prisma generated client
prisma/
  schema.prisma       # Database schema
  seed.mts            # Seed script for initial admin
```

## Key Features

- **Admin**: Login, manage products (CRUD, publish/unpublish), view all orders
- **Customer**: Register, login, browse products, place orders, view own orders
- **Security**: Password hashing (bcrypt), JWT auth, role-based access control, server-side price calculation
- **Order Logic**: Stock validation, price snapshot, atomic transaction with stock decrement

## Docker Production Build

```bash
docker build -t mvp-ecommerce .
docker run -p 3000:3000 --env-file .env mvp-ecommerce
```

## Deployment Environments

| Environment | APP_ENV | DEBUG | Notes |
|-------------|---------|-------|-------|
| Development | development | true | Local dev, can reset DB freely |
| Staging/QA | staging | false | Test data, mirrors production |
| Production | production | false | Real data, requires backup |
