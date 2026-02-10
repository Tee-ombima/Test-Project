CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('client', 'tenant', 'admin')),
  full_name TEXT,
  email CITEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_unique_per_tenant
  ON users (tenant_id, email, role)
  WHERE role IN ('client', 'tenant');

CREATE UNIQUE INDEX IF NOT EXISTS users_admin_unique
  ON users (email)
  WHERE role = 'admin';

-- Optional: seed a tenant plus platform admin + client for quick local testing.
-- Remove or comment out if you prefer to manage seed data explicitly.
WITH new_tenant AS (
  INSERT INTO tenants (slug, name)
  VALUES ('tenanttito', 'Tenant Tito')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
)
INSERT INTO users (tenant_id, role, full_name, email, password_hash)
SELECT NULL, 'admin', 'Admin Tito', 'admintito@example.com', crypt('Changeme1233', gen_salt('bf'))
UNION ALL
SELECT
  (SELECT id FROM new_tenant),
  'tenant',
  'Tenant Admin Tito',
  'tenant-admin@tenanttito.com',
  crypt('Changeme1233', gen_salt('bf'))
UNION ALL
SELECT
  (SELECT id FROM new_tenant),
  'client',
  'Client Tito',
  'clienttito@example.com',
  crypt('Changeme1233', gen_salt('bf'))
ON CONFLICT DO NOTHING;
-- Create tenant (if not already present)
INSERT INTO tenants (slug, name)
VALUES ('ombimatenant', 'Ombima Tenant')
ON CONFLICT (slug) DO NOTHING;

-- Create platform admin (role=admin, tenant_id NULL)
INSERT INTO users (tenant_id, role, full_name, email, password_hash)
VALUES (
  NULL,
  'admin',
  'Ombima Admin',
  'ombimaadmin@gmail.com',
  crypt('ChangeMe1233', gen_salt('bf'))
)
ON CONFLICT DO NOTHING;
