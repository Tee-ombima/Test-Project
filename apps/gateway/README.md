# Backend Gateway (Node.js)

Node.js BFF/API gateway for auth, TMDB search, and aggregation.

## Setup

1. Create a Postgres database (example name: `multitenant`).
2. Apply the schema in `db/schema.sql`.
3. Copy `.env.example` to `.env` and fill in values.

## Run

```bash
npm install
npm run dev
```

## Bootstrap data

Create a tenant:

```bash
TENANT_SLUG=northwind TENANT_NAME="Northwind Media" node scripts/create-tenant.js
```

Create a tenant admin:

```bash
USER_ROLE=tenant USER_EMAIL=tenant-admin@northwind.com USER_PASSWORD=ChangeMe123 TENANT_SLUG=northwind node scripts/create-user.js
```

Create a platform admin:

```bash
USER_ROLE=admin USER_EMAIL=admin@platform.com USER_PASSWORD=ChangeMe123 node scripts/create-user.js
```
