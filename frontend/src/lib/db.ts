import { Pool } from 'pg';

/**
 * Cloud PostgreSQL persistence layer for Setu AI (Next.js / Vercel Serverless)
 * Supports POSTGRES_URL, DATABASE_URL, NEON_DATABASE_URL, or SUPABASE_DB_URL.
 * Persists real farmers in `users`, `user_profiles`, `site_visits`, and `eligibility_logs`.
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

export interface RealUserRow {
  id: number;
  full_name: string;
  phone_masked: string;
  state: string;
  district: string;
  auth_method: string;
  is_active: boolean;
  created_at: string | null;
  last_login: string | null;
}

export interface RealVisitRow {
  id: number;
  visitor_id: string;
  page: string;
  device_type: string;
  location: string;
  visited_at: string | null;
}

export interface RealAnalyticsPayload {
  db_connected: boolean;
  db_provider: string;
  total_users: number;
  verified_today: number;
  total_human_visits: number;
  unique_visitors: number;
  bot_requests_filtered: number;
  total_evaluations: number;
  users: RealUserRow[];
  recent_visits: RealVisitRow[];
  districts: { name: string; users_count: number; percentage: number }[];
  message: string;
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

function getDbProviderLabel(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes('neon.tech')) return 'Neon PostgreSQL';
  if (lower.includes('supabase')) return 'Supabase PostgreSQL';
  if (lower.includes('vercel-storage')) return 'Vercel Postgres';
  if (lower.includes('railway')) return 'Railway PostgreSQL';
  if (lower.includes('render.com')) return 'Render PostgreSQL';
  return 'PostgreSQL Cloud';
}

function getPool(): Pool | null {
  const url = resolvePostgresUrl();
  if (!url) return null;

  if (!globalThis.__setuPgPool) {
    const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
    globalThis.__setuPgPool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 15_000,
      connectionTimeoutMillis: 5_000,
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
    })().catch((err) => {
      globalThis.__setuSchemaPromise = undefined;
      throw err;
    });
  }
  await globalThis.__setuSchemaPromise;
}

export function maskPhoneNumber(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '').slice(-10);
  if (digits.length < 10) return '+91 ******';
  return `+91 ${digits.slice(0, 3)}••••${digits.slice(-3)}`;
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
      await pool.query(
        `INSERT INTO user_profiles (user_id, state, age, land_size, income, category, occupation, gender)
         VALUES ($1, $2, 38, 1.5, 120000, 'General', 'Farmer', 'Any')
         ON CONFLICT (user_id) DO NOTHING`,
        [user.id, input.state]
      );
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
      await pool.query(
        `INSERT INTO user_profiles (user_id, state, age, land_size, income, category, occupation, gender)
         VALUES ($1, $2, 38, 1.5, 120000, 'General', 'Farmer', 'Any')
         ON CONFLICT (user_id) DO NOTHING`,
        [user.id, state]
      );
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

export async function getRealAnalyticsData(): Promise<RealAnalyticsPayload> {
  const url = resolvePostgresUrl();
  const pool = getPool();
  if (!pool || !url) {
    return {
      db_connected: false,
      db_provider: 'Not Configured',
      total_users: 0,
      verified_today: 0,
      total_human_visits: 0,
      unique_visitors: 0,
      bot_requests_filtered: 0,
      total_evaluations: 0,
      users: [],
      recent_visits: [],
      districts: [],
      message:
        'Cloud PostgreSQL (POSTGRES_URL / DATABASE_URL) is not linked in Vercel yet. Add a free Neon or Supabase Postgres URL in Vercel Environment Variables so every registered farmer and visitor saves permanently into your database tables.',
    };
  }

  try {
    await ensureSchema(pool);
    const [usersCountRes, todayUsersRes, visitsStatsRes, evalCountRes, usersRowsRes, recentVisitsRes, districtRes] =
      await Promise.all([
        pool.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM users`),
        pool.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM users WHERE created_at >= NOW() - INTERVAL '24 hours'`
        ),
        pool.query<{ human_visits: string; unique_visitors: string; bot_hits: string }>(`
          SELECT
            COUNT(*) FILTER (WHERE is_bot = FALSE)::text AS human_visits,
            COUNT(DISTINCT visitor_id) FILTER (WHERE is_bot = FALSE)::text AS unique_visitors,
            COUNT(*) FILTER (WHERE is_bot = TRUE)::text AS bot_hits
          FROM site_visits
        `),
        pool.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM eligibility_logs`),
        pool.query<DbUser>(`
          SELECT id, phone_number, full_name, state, district, is_active, auth_method, last_login, created_at
          FROM users
          ORDER BY created_at DESC NULLS LAST, id DESC
          LIMIT 100
        `),
        pool.query<{ id: number; visitor_id: string; page: string; device_type: string; country: string | null; city: string | null; visited_at: string | null }>(`
          SELECT id, visitor_id, page, device_type, country, city, visited_at
          FROM site_visits
          WHERE is_bot = FALSE
          ORDER BY visited_at DESC NULLS LAST, id DESC
          LIMIT 50
        `),
        pool.query<{ district: string; cnt: string }>(`
          SELECT COALESCE(NULLIF(TRIM(district), ''), 'Other') AS district, COUNT(*)::text AS cnt
          FROM users
          GROUP BY 1
          ORDER BY COUNT(*) DESC
          LIMIT 8
        `),
      ]);

    const totalUsers = parseInt(usersCountRes.rows[0]?.count || '0', 10);
    const verifiedToday = parseInt(todayUsersRes.rows[0]?.count || '0', 10);
    const totalHumanVisits = parseInt(visitsStatsRes.rows[0]?.human_visits || '0', 10);
    const uniqueVisitors = parseInt(visitsStatsRes.rows[0]?.unique_visitors || '0', 10);
    const botFiltered = parseInt(visitsStatsRes.rows[0]?.bot_hits || '0', 10);
    const totalEvaluations = parseInt(evalCountRes.rows[0]?.count || '0', 10);

    const users: RealUserRow[] = usersRowsRes.rows.map((u) => ({
      id: u.id,
      full_name: u.full_name || `Farmer ${u.phone_number.slice(-4)}`,
      phone_masked: maskPhoneNumber(u.phone_number),
      state: u.state || 'Gujarat',
      district: u.district || 'Rajkot',
      auth_method: u.auth_method || 'otp',
      is_active: u.is_active !== false,
      created_at: u.created_at ? new Date(u.created_at).toISOString() : null,
      last_login: u.last_login ? new Date(u.last_login).toISOString() : null,
    }));

    const recent_visits: RealVisitRow[] = recentVisitsRes.rows.map((v) => ({
      id: v.id,
      visitor_id: v.visitor_id || 'anon',
      page: v.page || '/',
      device_type: v.device_type || 'desktop',
      location: [v.city, v.country].filter(Boolean).join(', ') || 'India / Unknown',
      visited_at: v.visited_at ? new Date(v.visited_at).toISOString() : null,
    }));

    const districts = districtRes.rows.map((d) => {
      const cnt = parseInt(d.cnt || '0', 10);
      return {
        name: d.district,
        users_count: cnt,
        percentage: totalUsers > 0 ? Math.round((cnt / totalUsers) * 100) : 0,
      };
    });

    return {
      db_connected: true,
      db_provider: getDbProviderLabel(url),
      total_users: totalUsers,
      verified_today: verifiedToday,
      total_human_visits: totalHumanVisits,
      unique_visitors: uniqueVisitors,
      bot_requests_filtered: botFiltered,
      total_evaluations: totalEvaluations,
      users,
      recent_visits,
      districts,
      message: `Connected live to ${getDbProviderLabel(url)}. Showing authentic rows from your database tables.`,
    };
  } catch (err: any) {
    console.error('DB getRealAnalyticsData error:', err);
    return {
      db_connected: false,
      db_provider: 'Connection Error',
      total_users: 0,
      verified_today: 0,
      total_human_visits: 0,
      unique_visitors: 0,
      bot_requests_filtered: 0,
      total_evaluations: 0,
      users: [],
      recent_visits: [],
      districts: [],
      message: `Database connection failed: ${err?.message || 'Check POSTGRES_URL credentials in Vercel Environment Variables.'}`,
    };
  }
}
