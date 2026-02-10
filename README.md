# Test Project

High-level structure aligned to security zones.

## Layout

- `apps/frontend` - React + Vite client (untrusted zone)
- `apps/gateway` - Node.js API gateway (zero-trust access layer)
- `services/core` - Go core service (microservices layer)

## Run (local)

Frontend:

```bash
cd apps/frontend
npm install
npm run dev
```

Gateway:

```bash
cd apps/gateway
npm install
npm run dev
```

Core service:

```bash
cd services/core
go mod download
go run main.go
```
