// MySQL access. Uses DATABASE_URL (mysql://user:password@host:3306/database).
// Without it, development starts a temporary local MySQL - data is lost on restart.
const fs = require('fs');
const mysql = require('mysql2/promise');

let pool;

function sslOptions(host) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(host);
  if (process.env.DB_SSL === 'false' || (local && process.env.DB_SSL !== 'true')) return undefined;
  // DB_SSL_CA: the host's CA certificate (PEM text or a file path), for hosts that use a private CA.
  const ca = (process.env.DB_SSL_CA || '').trim();
  if (!ca) return { rejectUnauthorized: true };
  return { rejectUnauthorized: true, ca: ca.startsWith('-----BEGIN') ? ca.replace(/\\n/g, '\n') : fs.readFileSync(ca, 'utf8') };
}

async function connectionUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL.trim();
  if (process.env.NODE_ENV === 'production') throw new Error('DATABASE_URL is required in production.');
  console.warn('\n[WARN] DATABASE_URL not set - using a TEMPORARY local MySQL (dev only, data is lost on restart).\n');
  const { createDB } = require('mysql-memory-server');
  const db = await createDB({ version: '8.4.x', arch: process.arch === 'arm64' ? 'arm64' : 'x64' });
  return `mysql://${db.username}@127.0.0.1:${db.port}/${db.dbName}`;
}

async function connect() {
  let url;
  const raw = await connectionUrl();
  try { url = new URL(raw); } catch { throw new Error('DATABASE_URL is not a valid address.'); }
  if (url.protocol !== 'mysql:') throw new Error('DATABASE_URL must start with mysql://');
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!database) throw new Error('DATABASE_URL must end with the database name, e.g. /temple');
  pool = mysql.createPool({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    ssl: sslOptions(url.hostname),
    charset: 'utf8mb4',
    timezone: 'Z',
    connectionLimit: 5,
    // MySQL stores BOOLEAN as TINYINT(1); give the app real true/false values.
    typeCast: (field, next) => {
      if (field.type !== 'TINY' || field.length !== 1) return next();
      const v = next();
      return v === null ? null : Number(v) === 1;
    },
  });
  // Keep stored times in UTC whatever the server's own time zone is.
  pool.pool.on('connection', (c) => c.query("SET time_zone = '+00:00'"));
}

async function query(text, params = []) {
  const [result] = await pool.execute(text, params);
  return { rows: Array.isArray(result) ? result : [] };
}

const TABLE = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

async function init() {
  await connect();
  await query(`CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
  ) ${TABLE}`);
  await query(`CREATE TABLE IF NOT EXISTS settings (
    \`key\` VARCHAR(100) PRIMARY KEY,
    value MEDIUMTEXT NOT NULL
  ) ${TABLE}`);
  await query(`CREATE TABLE IF NOT EXISTS donations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    mobile VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    city VARCHAR(100),
    amount INT NOT NULL,
    txn_id VARCHAR(40) NOT NULL UNIQUE,
    payment_date VARCHAR(10) NOT NULL,
    screenshot VARCHAR(100),
    message TEXT,
    display_name BOOLEAN NOT NULL DEFAULT false,
    show_amount BOOLEAN NOT NULL DEFAULT false,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    admin_remarks TEXT,
    verified_at TIMESTAMP(3) NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
  ) ${TABLE}`);
  // Images live in the database because free hosts wipe the local disk on restart.
  await query(`CREATE TABLE IF NOT EXISTS files (
    name VARCHAR(100) PRIMARY KEY,
    is_public BOOLEAN NOT NULL,
    data MEDIUMBLOB NOT NULL
  ) ${TABLE}`);
  await query(`CREATE TABLE IF NOT EXISTS gallery (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    caption VARCHAR(200),
    file VARCHAR(100) NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
  ) ${TABLE}`);
  await query(`CREATE TABLE IF NOT EXISTS sponsors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    link VARCHAR(500) NOT NULL DEFAULT '',
    image VARCHAR(100),
    active BOOLEAN NOT NULL DEFAULT false
  ) ${TABLE}`);
  // Drafts, added once and hidden until an admin confirms each sponsor and shows it.
  const seeded = await query("SELECT `key` FROM settings WHERE `key` = 'sponsorsSeeded'");
  if (!seeded.rows.length) {
    for (const n of ['Jos Alukkas', 'RmKV', 'Pothys', 'The Chennai Silks', 'Varnams Hotel']) await query('INSERT INTO sponsors (name) VALUES (?)', [n]);
    await query("INSERT INTO settings (`key`, value) VALUES ('sponsorsSeeded', 'true')");
  }
}

module.exports = { query, init };
