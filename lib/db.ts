import { Pool } from "pg"

// Conexión a Postgres (Neon). Solo se usa desde el servidor; el navegador nunca la ve.
// Vercel define DATABASE_URL al conectar la base de datos desde la pestaña Storage.

let pool: Pool | null = null
let schemaReady: Promise<void> | null = null

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL)
}

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
    })
  }
  return pool
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip TEXT,
  user_agent TEXT,
  revoked_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGSERIAL PRIMARY KEY,
  ip TEXT,
  username TEXT,
  success BOOLEAN NOT NULL,
  reason TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_time ON login_attempts (ip, created_at);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS contact_messages_ip_time ON contact_messages (ip, created_at);
CREATE TABLE IF NOT EXISTS automations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  client TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'correo',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'en_desarrollo',
  drive_url TEXT NOT NULL DEFAULT '',
  reports_count INTEGER NOT NULL DEFAULT 0,
  last_report_at TIMESTAMPTZ,
  is_public BOOLEAN NOT NULL DEFAULT false,
  public_title TEXT NOT NULL DEFAULT '',
  public_summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL DEFAULT '',
  long_description TEXT NOT NULL DEFAULT '',
  main_image TEXT NOT NULL DEFAULT '',
  additional_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  live_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  featured BOOLEAN NOT NULL DEFAULT false,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Kodeia: campos de "Casos de éxito" y de contacto (se agregan sin tocar los datos existentes)
ALTER TABLE automations ADD COLUMN IF NOT EXISTS case_client TEXT NOT NULL DEFAULT '';
ALTER TABLE automations ADD COLUMN IF NOT EXISTS case_problem TEXT NOT NULL DEFAULT '';
ALTER TABLE automations ADD COLUMN IF NOT EXISTS case_solution TEXT NOT NULL DEFAULT '';
ALTER TABLE automations ADD COLUMN IF NOT EXISTS case_result TEXT NOT NULL DEFAULT '';
ALTER TABLE automations ADD COLUMN IF NOT EXISTS client_permission BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS servicio TEXT NOT NULL DEFAULT '';
-- Uso del chat de Kode (para limitar abusos y costos)
CREATE TABLE IF NOT EXISTS chat_usage (
  id BIGSERIAL PRIMARY KEY,
  ip TEXT NOT NULL,
  ai BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS chat_usage_ip_idx ON chat_usage (ip, created_at);
-- Conversaciones con Kode (se borran a los 90 días; la IP se guarda cifrada)
CREATE TABLE IF NOT EXISTS kode_chats (
  id TEXT PRIMARY KEY,
  ip_hash TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL DEFAULT '',
  messages JSONB NOT NULL DEFAULT '[]',
  turns INT NOT NULL DEFAULT 0,
  unanswered INT NOT NULL DEFAULT 0,
  lead BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS kode_chats_updated_idx ON kode_chats (updated_at DESC);
CREATE TABLE IF NOT EXISTS activity_log (
  id BIGSERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(SCHEMA)
      .then(() => undefined)
      .catch((err) => {
        schemaReady = null
        throw err
      })
  }
  return schemaReady
}

/** Consulta parametrizada. Usar SIEMPRE $1, $2... para los valores (evita inyección SQL). */
export async function sql<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema()
  const result = await getPool().query(text, params as any[])
  return result.rows as T[]
}

export async function logActivity(action: string, detail = ""): Promise<void> {
  if (!hasDb()) return
  try {
    await sql("INSERT INTO activity_log (action, detail) VALUES ($1, $2)", [action, detail.slice(0, 300)])
  } catch (e) {
    console.error("activity log error", e)
  }
}

export async function getSetting<T>(key: string): Promise<T | null> {
  if (!hasDb()) return null
  const rows = await sql<{ value: T }>("SELECT value FROM settings WHERE key = $1", [key])
  return rows[0]?.value ?? null
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await sql(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  )
}

export async function deleteSetting(key: string): Promise<void> {
  await sql("DELETE FROM settings WHERE key = $1", [key])
}
