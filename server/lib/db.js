// PostgreSQL access. Uses DATABASE_URL in production; falls back to an in-memory
// emulator (pg-mem) for local development ONLY - data is lost on restart.
let pool;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });
} else {
  if (process.env.NODE_ENV === 'production') {
    console.error('DATABASE_URL is required in production.');
    process.exit(1);
  }
  console.warn('\n[WARN] DATABASE_URL not set - using NON-PERSISTENT in-memory database (dev only).\n');
  const { newDb } = require('pg-mem');
  const { Pool } = newDb().adapters.createPg();
  pool = new Pool();
}

// Hosted databases close idle connections; without a handler that would crash the server.
if (pool.on) pool.on('error', (e) => console.error('Idle database connection error:', e.message));

const query = (text, params = []) => pool.query(text, params);

async function init() {
  await query(`CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  )`);
  await query(`CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`);
  await query(`CREATE TABLE IF NOT EXISTS donations (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    email TEXT,
    city TEXT,
    amount INTEGER NOT NULL,
    txn_id TEXT NOT NULL UNIQUE,
    payment_date TEXT NOT NULL,
    screenshot TEXT,
    message TEXT,
    display_name BOOLEAN NOT NULL DEFAULT false,
    show_amount BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'PENDING',
    admin_remarks TEXT,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  // Images live in the database because free hosts wipe the local disk on restart.
  await query(`CREATE TABLE IF NOT EXISTS files (
    name TEXT PRIMARY KEY,
    is_public BOOLEAN NOT NULL,
    data TEXT NOT NULL
  )`);
  await query(`CREATE TABLE IF NOT EXISTS gallery (
    id SERIAL PRIMARY KEY,
    category TEXT NOT NULL,
    caption TEXT,
    file TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  await query(`CREATE TABLE IF NOT EXISTS sponsors (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    link TEXT NOT NULL DEFAULT '',
    image TEXT,
    active BOOLEAN NOT NULL DEFAULT false
  )`);
  // Drafts, added once and hidden until an admin confirms each sponsor and shows it.
  const seeded = await query("SELECT key FROM settings WHERE key = 'sponsorsSeeded'");
  if (!seeded.rows.length) {
    for (const n of ['Jos Alukkas', 'RmKV', 'Pothys', 'The Chennai Silks', 'Varnams Hotel']) await query('INSERT INTO sponsors (name) VALUES ($1)', [n]);
    await query("INSERT INTO settings (key, value) VALUES ('sponsorsSeeded', 'true')");
  }
}

module.exports = { query, init };
