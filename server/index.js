require('dotenv').config();
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') { console.error('JWT_SECRET is required in production.'); process.exit(1); }
  process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
  console.warn('[WARN] JWT_SECRET not set - generated a temporary one (admin sessions reset on restart).');
}

const { query, init } = require('./lib/db');
const { PUBLIC, HttpError, sendImage, wrap } = require('./lib/util');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com'],
    imgSrc: ["'self'", 'data:', 'blob:'], connectSrc: ["'self'"], objectSrc: ["'none'"],
    ...(process.env.NODE_ENV === 'production' ? {} : { upgradeInsecureRequests: null }),
  } },
  hsts: process.env.NODE_ENV === 'production',
  crossOriginResourcePolicy: { policy: 'same-site' },
}));
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => (req.secure ? next() : res.redirect(301, 'https://' + req.headers.host + req.originalUrl)));
}
app.use(express.json({ limit: '200kb' }));

// Only *public* images are served. Payment screenshots need an admin login.
app.get('/uploads/:name', wrap((req, res) => sendImage(res, PUBLIC, req.params.name, 'public, max-age=604800')));
app.use('/api/public', require('./routes/public'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found.')));

const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'Image is too large (max 5 MB).' });
  if (err.name === 'MulterError') return res.status(400).json({ error: 'Invalid upload.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request body.' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

async function seedAdmin() {
  const { rows } = await query('SELECT COUNT(*) AS c FROM admins');
  if (Number(rows[0].c) > 0) return;
  let email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  let password = process.env.ADMIN_PASSWORD || '';
  let generated = false;
  if (!email) email = 'admin@temple.local';
  if (password.length < 10) {
    if (process.env.NODE_ENV === 'production') { console.error('Set ADMIN_PASSWORD (min 10 chars) for first run.'); process.exit(1); }
    password = crypto.randomBytes(9).toString('base64url'); generated = true;
  }
  await query('INSERT INTO admins (email, password_hash) VALUES ($1,$2)', [email, await bcrypt.hash(password, 12)]);
  console.log(generated ? `[SETUP] Admin created. Email: ${email}  Temporary password: ${password}  (change it after login)` : `[SETUP] Admin created for ${email}`);
}

const port = process.env.PORT || 4000;
init().then(seedAdmin).then(() => app.listen(port, () => console.log(`API listening on http://localhost:${port}`)))
  .catch((e) => { console.error('Startup failed:', e); process.exit(1); });
