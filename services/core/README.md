# Core Service (Go)

Go service for multitenant core APIs and JWT validation.

## Setup

Copy `.env.example` to `.env` and use the same JWT settings as the gateway.

## Run

```bash
go mod download
go run main.go
```

## Endpoints

- `GET /health`
- `GET /v1/tenants/{tenantId}/summary` (JWT required)
