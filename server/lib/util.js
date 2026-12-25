const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { query } = require('./db');

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const PUBLIC = true;   // served openly (temple photos, QR)
const PRIVATE = false; // payment screenshots - admin only

const memory = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

// Identify real image type from magic bytes (never trust client mimetype / extension)
function sniff(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

async function saveImage(buf, isPublic) {
  const ext = sniff(buf);
  if (!ext) throw new HttpError(400, 'Only JPG, PNG or WEBP images are allowed.');
  const name = crypto.randomBytes(16).toString('hex') + '.' + ext;
  await query('INSERT INTO files (name, is_public, data) VALUES ($1, $2, $3)', [name, isPublic, buf.toString('base64')]);
  return name;
}

async function removeFile(isPublic, name) {
  if (!name) return;
  await query('DELETE FROM files WHERE name = $1 AND is_public = $2', [path.basename(name), isPublic]);
}

// Sends a stored image; returns 404 unless its visibility matches.
async function sendImage(res, isPublic, name, cacheControl) {
  const { rows } = await query('SELECT data FROM files WHERE name = $1 AND is_public = $2', [path.basename(name), isPublic]);
  if (!rows.length) throw new HttpError(404, 'File missing.');
  res.set('Cache-Control', cacheControl);
  res.type(path.extname(name)).send(Buffer.from(rows[0].data, 'base64'));
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { HttpError, PUBLIC, PRIVATE, memory, saveImage, removeFile, sendImage, wrap };
