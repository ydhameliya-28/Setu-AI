import { Pool } from 'pg';

/**
 * Hardened Cloud PostgreSQL persistence & security layer for Setu AI.
 * Persists farmers (`users`, `user_profiles`), traffic (`site_visits`, `eligibility_logs`),
 * and persistent security state (`used_nonces`, `auth_lockouts`, `security_audit_logs`).
 */

export interface DbUser {
  id: number;
  phone_number: string;
  full_name: string | null;
  email: string | null;
  password_hash: string | null;
  state: string | null;
  district: string | null;
  role: string | null;
  is_active: boolean | null;
  auth_method?: string | null;
  last_login: string | null;
  created_at: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __setuPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __setuSchemaPromise: Promise<void> | undefined;
}

function resolvePostgresUrl(): string {
  const priorityCandidates = [
    process.env.POSTGRES_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.STORAGE_POSTGRES_URL,
    process.env.STORAGE_DATABASE_URL,
    process.env.NEON_DATABASE_URL,
    process.env.SUPABASE_DB_URL,
  ];
  for (const c of priorityCandidates) {
    if (c && (c.startsWith('postgres://') || c.startsWith('postgresql://'))) {
      return c.trim();
    }
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (
      val &&
      (key.endsWith('POSTGRES_URL') || key.endsWith('DATABASE_URL')) &&
      (val.startsWith('postgres://') || val.startsWith('postgresql://'))
    ) {
      return val.trim();
    }
  }
  return '';
}

export function isDatabaseConfigured(): boolean {
  return resolvePostgresUrl().length > 0;
}

function maskPhoneForAudit(phone?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length < 4) return '***';
  return `******${digits.slice(-4)}`;
}

function getPool(): Pool | null {
  const url = resolvePostgresUrl();
  if (!url) return null;

  if (!globalThis.__setuPgPool) {
    const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
    globalThis.__setuPgPool = new Pool({
      connectionString: url,
      max: 5,
      idleTimeoutMillis: 15_000,
      connectionTimeoutMillis: 5_000,
      query_timeout: 8_000,
      application_name: 'setu-ai-web',
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return globalThis.__setuPgPool;
}

async function ensureSchema(pool: Pool): Promise<void> {
  if (!globalThis.__setuSchemaPromise) {
    globalThis.__setuSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          phone_number VARCHAR(20) UNIQUE NOT NULL,
          full_name VARCHAR(150),
          email VARCHAR(150),
          password_hash VARCHAR(255),
          state VARCHAR(100) DEFAULT 'Gujarat',
          district VARCHAR(100) DEFAULT 'Rajkot',
          role VARCHAR(50) DEFAULT 'farmer',
          is_active BOOLEAN DEFAULT TRUE,
          auth_method VARCHAR(30) DEFAULT 'otp',
          last_login TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_method VARCHAR(30) DEFAULT 'otp';`);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS user_profiles (
          id SERIAL PRIMARY KEY,
          user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
          age INTEGER,
          land_size DOUBLE PRECISION,
          income DOUBLE PRECISION,
          state VARCHAR(100),
          category VARCHAR(100),
          occupation VARCHAR(100),
          gender VARCHAR(50)
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_visits (
          id SERIAL PRIMARY KEY,
          visitor_id VARCHAR(64),
          page VARCHAR(120) DEFAULT '/',
          device_type VARCHAR(30) DEFAULT 'desktop',
          is_bot BOOLEAN DEFAULT FALSE,
          country VARCHAR(64),
          city VARCHAR(64),
          user_agent VARCHAR(255),
          visited_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS eligibility_logs (
          id SERIAL PRIMARY KEY,
          phone_number VARCHAR(20),
          state VARCHAR(100),
          district VARCHAR(100),
          land_size DOUBLE PRECISION,
          eligible_count INTEGER DEFAULT 0,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS used_nonces (
          nonce VARCHAR(64) PRIMARY KEY,
          purpose VARCHAR(20) NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS auth_lockouts (
          phone_number VARCHAR(20) PRIMARY KEY,
          failed_attempts INTEGER NOT NULL DEFAULT 0,
          lock_until TIMESTAMPTZ,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS security_audit_logs (
          id SERIAL PRIMARY KEY,
          event_type VARCHAR(60) NOT NULL,
          phone_masked VARCHAR(30),
          ip_hash VARCHAR(64),
          status VARCHAR(20) NOT NULL,
          detail VARCHAR(255),
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await pool.query(`CREATE INDEX IF NOT EXISTS idx_used_nonces_exp ON used_nonces (expires_at);`);
      await pool.query(`CREATE INDEX IF NOT EXISTS idx_security_audit_created ON security_audit_logs (created_at);`);
      await pool.query(`CREATE INDEX IF NOT EXISTS idx_site_visits_at ON site_visits (visited_at);`);
    })().catch((err) => {
      globalThis.__setuSchemaPromise = undefined;
      throw err;
    });
  }
  await globalThis.__setuSchemaPromise;
}

export async function findUserByPhone(phone: string): Promise<DbUser | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    await ensureSchema(pool);
    const res = await pool.query<DbUser>(
      `SELECT id, phone_number, full_name, email, password_hash, state, district, role, is_active, auth_method, last_login, created_at
       FROM users WHERE phone_number = $1 LIMIT 1`,
      [phone]
    );
    return res.rows[0] || null;
  } catch (err) {
    console.error('DB findUserByPhone error:', err);
    return null;
  }
}

async function ensureDefaultUserProfile(pool: Pool, userId: number, state: string): Promise<void> {
  await pool.query(
    `INSERT INTO user_profiles (user_id, state, age, land_size, income, category, occupation, gender)
     VALUES ($1, $2, 38, 1.5, 120000, 'General', 'Farmer', 'Any')
     ON CONFLICT (user_id) DO NOTHING`,
    [userId, state]
  );
}

export async function registerDbUser(input: {
  phone_number: string;
  full_name: string;
  email?: string;
  password_hash: string;
  state: string;
  district: string;
}): Promise<{ user: DbUser | null; conflict: boolean }> {
  const pool = getPool();
  if (!pool) return { user: null, conflict: false };
  try {
    await ensureSchema(pool);
    const existing = await pool.query<{ id: number }>(
      `SELECT id FROM users WHERE phone_number = $1 LIMIT 1`,
      [input.phone_number]
    );
    if (existing.rows.length > 0) {
      return { user: null, conflict: true };
    }

    const inserted = await pool.query<DbUser>(
      `INSERT INTO users (phone_number, full_name, email, password_hash, state, district, role, is_active, auth_method, last_login, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'farmer', TRUE, 'register', NOW(), NOW())
       RETURNING id, phone_number, full_name, email, password_hash, state, district, role, is_active, auth_method, last_login, created_at`,
      [input.phone_number, input.full_name, input.email || null, input.password_hash, input.state, input.district]
    );
    const user = inserted.rows[0];
    if (user) {
      await ensureDefaultUserProfile(pool, user.id, input.state);
    }
    return { user: user || null, conflict: false };
  } catch (err) {
    console.error('DB registerDbUser error:', err);
    return { user: null, conflict: false };
  }
}

export async function upsertVerifiedOtpUser(input: {
  phone_number: string;
  full_name?: string;
  state?: string;
  district?: string;
}): Promise<DbUser | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    await ensureSchema(pool);
    const existing = await findUserByPhone(input.phone_number);
    if (existing) {
      const updated = await pool.query<DbUser>(
        `UPDATE users SET last_login = NOW() WHERE id = $1
         RETURNING id, phone_number, full_name, email, password_hash, state, district, role, is_active, auth_method, last_login, created_at`,
        [existing.id]
      );
      return updated.rows[0] || existing;
    }

    const fallbackName = input.full_name?.trim() || `Farmer ${input.phone_number.slice(-4)}`;
    const state = input.state || 'Gujarat';
    const district = input.district || 'Rajkot';
    const inserted = await pool.query<DbUser>(
      `INSERT INTO users (phone_number, full_name, state, district, role, is_active, auth_method, last_login, created_at)
       VALUES ($1, $2, $3, $4, 'farmer', TRUE, 'otp', NOW(), NOW())
       ON CONFLICT (phone_number) DO UPDATE SET last_login = NOW()
       RETURNING id, phone_number, full_name, email, password_hash, state, district, role, is_active, auth_method, last_login, created_at`,
      [input.phone_number, fallbackName, state, district]
    );
    const user = inserted.rows[0];
    if (user) {
      await ensureDefaultUserProfile(pool, user.id, state);
    }
    return user || null;
  } catch (err) {
    console.error('DB upsertVerifiedOtpUser error:', err);
    return null;
  }
}

export async function updateLastLogin(phone: string): Promise<void> {
  const pool = getPool();
  if (!pool) return;
  try {
    await ensureSchema(pool);
    await pool.query(`UPDATE users SET last_login = NOW() WHERE phone_number = $1`, [phone]);
  } catch (err) {
    console.error('DB updateLastLogin error:', err);
  }
}

/**
 * Atomically marks a cryptographic nonce as consumed in PostgreSQL.
 * Returns false if already consumed (replay detected); true if fresh or DB unavailable.
 */
export async function consumeDbNonce(nonce: string, purpose: string, expiresAtSec: number): Promise<boolean> {
  const pool = getPool();
  if (!pool) return true;
  try {
    await ensureSchema(pool);
    if (Math.random() < 0.05) {
      await pool.query(`DELETE FROM used_nonces WHERE expires_at < NOW()`).catch(() => {});
    }
    const res = await pool.query<{ nonce: string }>(
      `INSERT INTO used_nonces (nonce, purpose, expires_at)
       VALUES ($1, $2, to_timestamp($3))
       ON CONFLICT (nonce) DO NOTHING
       RETURNING nonce`,
      [nonce.slice(0, 64), purpose.slice(0, 20), expiresAtSec + 120]
    );
    return res.rows.length > 0;
  } catch (err) {
    console.error('DB consumeDbNonce error:', err);
    return true;
  }
}

export async function getDbLockoutStatus(phone: string): Promise<{ count: number; lockUntilSec: number }> {
  const pool = getPool();
  if (!pool) return { count: 0, lockUntilSec: 0 };
  try {
    await ensureSchema(pool);
    const res = await pool.query<{ failed_attempts: number; lock_sec: string | null }>(
      `SELECT failed_attempts, EXTRACT(EPOCH FROM lock_until)::bigint::text AS lock_sec
       FROM auth_lockouts WHERE phone_number = $1 LIMIT 1`,
      [phone]
    );
    const row = res.rows[0];
    if (!row) return { count: 0, lockUntilSec: 0 };
    return {
      count: row.failed_attempts || 0,
      lockUntilSec: row.lock_sec ? parseInt(row.lock_sec, 10) : 0,
    };
  } catch {
    return { count: 0, lockUntilSec: 0 };
  }
}

export async function recordDbAuthFailure(phone: string): Promise<{ count: number; lockUntilSec: number }> {
  const pool = getPool();
  if (!pool) return { count: 0, lockUntilSec: 0 };
  try {
    await ensureSchema(pool);
    const res = await pool.query<{ failed_attempts: number; lock_sec: string | null }>(
      `INSERT INTO auth_lockouts (phone_number, failed_attempts, lock_until, updated_at)
       VALUES ($1, 1, NULL, NOW())
       ON CONFLICT (phone_number) DO UPDATE SET
         failed_attempts = CASE
           WHEN auth_lockouts.lock_until IS NOT NULL AND auth_lockouts.lock_until < NOW() THEN 1
           ELSE auth_lockouts.failed_attempts + 1
         END,
         lock_until = CASE
           WHEN (CASE WHEN auth_lockouts.lock_until IS NOT NULL AND auth_lockouts.lock_until < NOW() THEN 1 ELSE auth_lockouts.failed_attempts + 1 END) >= 5
             THEN NOW() + INTERVAL '5 minutes'
           ELSE NULL
         END,
         updated_at = NOW()
       RETURNING failed_attempts, EXTRACT(EPOCH FROM lock_until)::bigint::text AS lock_sec`,
      [phone]
    );
    const row = res.rows[0];
    return {
      count: row?.failed_attempts || 1,
      lockUntilSec: row?.lock_sec ? parseInt(row.lock_sec, 10) : 0,
    };
  } catch {
    return { count: 0, lockUntilSec: 0 };
  }
}

export async function clearDbAuthLockout(phone: string): Promise<void> {
  const pool = getPool();
  if (!pool) return;
  try {
    await ensureSchema(pool);
    await pool.query(`DELETE FROM auth_lockouts WHERE phone_number = $1`, [phone]);
  } catch {
    // non-fatal cleanup
  }
}

export async function recordSecurityAuditEvent(input: {
  event_type: string;
  phone?: string;
  ip_hash?: string;
  status: 'allowed' | 'blocked' | 'failed' | 'success' | 'locked';
  detail?: string;
}): Promise<void> {
  const pool = getPool();
  if (!pool) return;
  try {
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO security_audit_logs (event_type, phone_masked, ip_hash, status, detail, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [
        input.event_type.slice(0, 60),
        maskPhoneForAudit(input.phone),
        input.ip_hash?.slice(0, 64) || null,
        input.status.slice(0, 20),
        input.detail?.slice(0, 255) || null,
      ]
    );
  } catch {
    // Audit logging must not crash user flows
  }
}

export async function recordSiteVisit(input: {
  visitor_id: string;
  page: string;
  device_type: string;
  is_bot: boolean;
  country?: string;
  city?: string;
  user_agent?: string;
}): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  try {
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO site_visits (visitor_id, page, device_type, is_bot, country, city, user_agent, visited_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [
        input.visitor_id.slice(0, 64),
        input.page.slice(0, 120),
        input.device_type.slice(0, 30),
        input.is_bot,
        input.country?.slice(0, 64) || null,
        input.city?.slice(0, 64) || null,
        input.user_agent?.slice(0, 255) || null,
      ]
    );
    return true;
  } catch (err) {
    console.error('DB recordSiteVisit error:', err);
    return false;
  }
}

export async function recordEligibilityLog(input: {
  phone_number?: string;
  state: string;
  district?: string;
  land_size: number;
  eligible_count: number;
}): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  try {
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO eligibility_logs (phone_number, state, district, land_size, eligible_count, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [
        input.phone_number?.slice(0, 20) || null,
        input.state.slice(0, 100),
        input.district?.slice(0, 100) || null,
        input.land_size,
        input.eligible_count,
      ]
    );
    return true;
  } catch (err) {
    console.error('DB recordEligibilityLog error:', err);
    return false;
  }
}
