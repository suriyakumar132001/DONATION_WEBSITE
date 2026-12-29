const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { query } = require('../lib/db');
const { getSettings, setSetting, SECTIONS } = require('../lib/settings');
const { computeStats } = require('../lib/stats');
const { HttpError, PRIVATE, PUBLIC, memory, saveImage, removeFile, sendImage, wrap } = require('../lib/util');

const router = express.Router();
const SECRET = process.env.JWT_SECRET;
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' } });

router.post('/login', loginLimiter, wrap(async (req, res) => {
  const p = z.object({ email: z.string().trim().toLowerCase().max(200), password: z.string().max(200) }).safeParse(req.body);
  if (!p.success) throw new HttpError(400, 'Email and password are required.');
  const { rows } = await query('SELECT id, email, password_hash FROM admins WHERE email = ?', [p.data.email]);
  const admin = rows[0];
  const ok = await bcrypt.compare(p.data.password, admin ? admin.password_hash : DUMMY_HASH);
  if (!admin || !ok) throw new HttpError(401, 'Invalid email or password.');
  const token = jwt.sign({ sub: admin.id, email: admin.email, role: 'admin' }, SECRET, { expiresIn: '8h', algorithm: 'HS256' });
  res.json({ token, email: admin.email });
}));

// ---- everything below requires a valid admin JWT ----
function requireAdmin(req, _res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Authentication required.'));
  try {
    const payload = jwt.verify(token, SECRET, { algorithms: ['HS256'] });
    if (payload.role !== 'admin') throw new Error('role');
    req.admin = payload;
    next();
  } catch { next(new HttpError(401, 'Session expired. Please log in again.')); }
}
router.use(requireAdmin);

router.get('/me', (req, res) => res.json({ email: req.admin.email }));

router.post('/password', wrap(async (req, res) => {
  const p = z.object({ current: z.string(), next: z.string().min(10, 'New password must be at least 10 characters').max(200) }).safeParse(req.body);
  if (!p.success) throw new HttpError(400, p.error.issues[0].message);
  const { rows } = await query('SELECT password_hash FROM admins WHERE id = ?', [req.admin.sub]);
  if (!rows[0] || !(await bcrypt.compare(p.data.current, rows[0].password_hash))) throw new HttpError(400, 'Current password is incorrect.');
  await query('UPDATE admins SET password_hash = ? WHERE id = ?', [await bcrypt.hash(p.data.next, 12), req.admin.sub]);
  res.json({ ok: true });
}));

// ---------- donations ----------
const mapDonation = (d) => ({
  id: d.id, name: d.name, mobile: d.mobile, email: d.email, city: d.city, amount: Number(d.amount),
  txnId: d.txn_id, paymentDate: d.payment_date, hasScreenshot: !!d.screenshot, message: d.message,
  displayName: d.display_name, showAmount: d.show_amount, status: d.status, remarks: d.admin_remarks,
  verifiedAt: d.verified_at, createdAt: d.created_at,
});

async function filteredDonations({ q, status, from, to }) {
  const { rows } = await query('SELECT * FROM donations ORDER BY id DESC');
  const needle = (q || '').trim().toLowerCase();
  return rows.map(mapDonation).filter((d) =>
    (!status || d.status === status) &&
    (!from || d.paymentDate >= from) &&
    (!to || d.paymentDate <= to) &&
    (!needle || d.name.toLowerCase().includes(needle) || d.txnId.toLowerCase().includes(needle) || d.mobile.includes(needle)));
}
const filterParams = (req) => {
  const ok = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '');
  const st = ['PENDING', 'VERIFIED', 'REJECTED'].includes(req.query.status) ? req.query.status : '';
  return { q: String(req.query.q || '').slice(0, 100), status: st, from: ok(req.query.from), to: ok(req.query.to) };
};

router.get('/donations', wrap(async (req, res) => res.json(await filteredDonations(filterParams(req)))));

router.patch('/donations/:id', wrap(async (req, res) => {
  const p = z.object({ status: z.enum(['PENDING', 'VERIFIED', 'REJECTED']), remarks: z.string().trim().max(500).optional() }).safeParse(req.body);
  if (!p.success) throw new HttpError(400, 'Invalid status or remarks.');
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id.');
  const verifiedAt = p.data.status === 'VERIFIED' ? new Date() : null;
  await query('UPDATE donations SET status = ?, admin_remarks = ?, verified_at = ? WHERE id = ?',
    [p.data.status, p.data.remarks || null, verifiedAt, id]);
  const { rows } = await query('SELECT * FROM donations WHERE id = ?', [id]);
  if (!rows.length) throw new HttpError(404, 'Donation not found.');
  res.json(mapDonation(rows[0]));
}));

// Screenshots are never exposed publicly - only through this authenticated route.
router.get('/donations/:id/screenshot', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10) || 0;
  const { rows } = await query('SELECT screenshot FROM donations WHERE id = ?', [id]);
  const file = rows[0] && rows[0].screenshot;
  if (!file) throw new HttpError(404, 'No screenshot.');
  await sendImage(res, PRIVATE, file, 'private, no-store');
}));

// ---------- reports ----------
router.get('/reports', wrap(async (req, res) => {
  const { from, to } = filterParams(req);
  const list = (await filteredDonations({ from, to }));
  const sum = (arr) => arr.reduce((s, d) => s + d.amount, 0);
  const by = (st) => list.filter((d) => d.status === st);
  const verified = by('VERIFIED');
  const group = (len) => {
    const m = new Map();
    for (const d of verified) { const k = d.paymentDate.slice(0, len); const e = m.get(k) || { period: k, total: 0, count: 0 }; e.total += d.amount; e.count++; m.set(k, e); }
    return [...m.values()].sort((a, b) => (a.period < b.period ? 1 : -1));
  };
  res.json({
    verified: { total: sum(verified), count: verified.length },
    pending: { total: sum(by('PENDING')), count: by('PENDING').length },
    rejected: { total: sum(by('REJECTED')), count: by('REJECTED').length },
    contributors: new Set(verified.map((d) => d.mobile)).size,
    daily: group(10), monthly: group(7),
  });
}));

router.get('/export/:format', wrap(async (req, res) => {
  const list = await filteredDonations(filterParams(req));
  const stamp = new Date().toISOString().slice(0, 10);
  if (req.params.format === 'xlsx') {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Donations');
    ws.columns = [
      { header: 'ID', key: 'id', width: 6 }, { header: 'Payment Date', key: 'paymentDate', width: 14 },
      { header: 'Name', key: 'name', width: 24 }, { header: 'Mobile', key: 'mobile', width: 14 },
      { header: 'Village/City', key: 'city', width: 18 }, { header: 'Amount (INR)', key: 'amount', width: 14 },
      { header: 'Transaction ID', key: 'txnId', width: 24 }, { header: 'Status', key: 'status', width: 12 },
      { header: 'Admin Remarks', key: 'remarks', width: 30 },
    ];
    ws.getRow(1).font = { bold: true };
    list.forEach((d) => ws.addRow(d));
    ws.addRow([]);
    ws.addRow(['', '', '', 'Verified total', list.filter((d) => d.status === 'VERIFIED').reduce((s, d) => s + d.amount, 0)]);
    res.set({ 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="donations-${stamp}.xlsx"` });
    await wb.xlsx.write(res);
    return res.end();
  }
  if (req.params.format === 'pdf') {
    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="donations-${stamp}.pdf"` });
    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
    doc.pipe(res);
    doc.fontSize(16).text('Sudalaimadan Swamy Temple - Kumbabishekam Donation Report', { align: 'center' });
    doc.fontSize(9).text(`Generated ${new Date().toLocaleString('en-IN')}`, { align: 'center' }).moveDown();
    const cols = [['Date', 62], ['Name', 130], ['Mobile', 70], ['Village/City', 100], ['Amount', 60], ['Txn ID', 150], ['Status', 70]];
    const row = (vals, bold) => {
      if (doc.y > 540) doc.addPage();
      let x = 30; const y = doc.y;
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(8);
      vals.forEach((v, i) => { doc.text(String(v ?? ''), x, y, { width: cols[i][1] - 4, height: 11, ellipsis: true }); x += cols[i][1]; });
      doc.y = y + 14;
    };
    row(cols.map((c) => c[0]), true);
    list.forEach((d) => row([d.paymentDate, d.name, d.mobile, d.city, d.amount, d.txnId, d.status]));
    const vt = list.filter((d) => d.status === 'VERIFIED').reduce((s, d) => s + d.amount, 0);
    doc.moveDown().font('Helvetica-Bold').fontSize(10).text(`Verified total: INR ${vt.toLocaleString('en-IN')}`, 30);
    doc.end();
    return;
  }
  throw new HttpError(404, 'Unknown format.');
}));

// ---------- content management ----------
const text = (n) => z.string().trim().max(n);
const settingsSchema = z.object({
  templeNameTa: text(200), templeNameEn: text(200),
  suggestedAmount: z.coerce.number().int().min(1).max(10000000),
  targetAmount: z.coerce.number().int().min(0).max(1000000000),
  upiId: text(100).refine((v) => v === '' || /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v), 'Invalid UPI ID format'),
  upiName: text(100),
  about: z.object(Object.fromEntries(SECTIONS.map((s) => [s, z.object({ en: text(3000), ta: text(3000) })]))),
  contact: z.object({
    address: text(300), village: text(100), district: text(100), state: text(100), person: text(100),
    mobile: text(20).refine((v) => v === '' || /^[+\d\s-]{7,20}$/.test(v), 'Invalid mobile number'),
    whatsapp: text(20).refine((v) => v === '' || /^[+\d\s-]{7,20}$/.test(v), 'Invalid WhatsApp number'),
    mapsUrl: text(500).refine((v) => v === '' || /^https:\/\//i.test(v), 'Maps link must start with https://'),
  }),
}).partial();

router.put('/settings', wrap(async (req, res) => {
  const p = settingsSchema.safeParse(req.body);
  if (!p.success) throw new HttpError(400, p.error.issues[0].message);
  for (const [k, v] of Object.entries(p.data)) await setSetting(k, v);
  res.json(await getSettings());
}));

router.get('/settings', wrap(async (_req, res) => res.json({ settings: await getSettings(), stats: await computeStats(await getSettings()) })));

// Upload hero photo or UPI QR image (the original files you provide - nothing is generated)
router.post('/upload/:kind(hero|qr)', memory.single('file'), wrap(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose an image file.');
  const key = req.params.kind === 'hero' ? 'heroImage' : 'qrImage';
  const old = (await getSettings())[key];
  const name = await saveImage(req.file.buffer, PUBLIC);
  await setSetting(key, '/uploads/' + name);
  if (old) await removeFile(PUBLIC, old);
  res.json({ [key]: '/uploads/' + name });
}));
router.delete('/upload/:kind(hero|qr)', wrap(async (req, res) => {
  const key = req.params.kind === 'hero' ? 'heroImage' : 'qrImage';
  const old = (await getSettings())[key];
  await setSetting(key, '');
  await removeFile(PUBLIC, old);
  res.json({ ok: true });
}));

const CATEGORIES = ['temple', 'swamy', 'renovation', 'preparation', 'events'];
router.post('/gallery', memory.single('file'), wrap(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose an image file.');
  const category = CATEGORIES.includes(req.body.category) ? req.body.category : null;
  if (!category) throw new HttpError(400, 'Invalid category.');
  const name = await saveImage(req.file.buffer, PUBLIC);
  const caption = String(req.body.caption || '').trim().slice(0, 200) || null;
  await query('INSERT INTO gallery (category, caption, file) VALUES (?,?,?)', [category, caption, name]);
  res.status(201).json({ ok: true });
}));
router.delete('/gallery/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10) || 0;
  const { rows } = await query('SELECT file FROM gallery WHERE id = ?', [id]);
  await query('DELETE FROM gallery WHERE id = ?', [id]);
  if (rows[0]) await removeFile(PUBLIC, rows[0].file);
  res.json({ ok: true });
}));

// ---------- sponsors / advertisements ----------
const sponsorSchema = z.object({
  name: text(100).min(1, 'Name is required'),
  link: text(500).refine((v) => v === '' || /^https:\/\//i.test(v), 'Link must start with https://'),
  active: z.boolean(),
});
const parseSponsor = (body) => {
  const p = sponsorSchema.safeParse(body);
  if (!p.success) throw new HttpError(400, p.error.issues[0].message);
  return p.data;
};
const findSponsor = async (req) => {
  const { rows } = await query('SELECT * FROM sponsors WHERE id = ?', [parseInt(req.params.id, 10) || 0]);
  if (!rows.length) throw new HttpError(404, 'Not found.');
  return rows[0];
};
router.get('/sponsors', wrap(async (_req, res) => {
  const { rows } = await query('SELECT * FROM sponsors ORDER BY id');
  res.json(rows.map((s) => ({ ...s, image: s.image ? '/uploads/' + s.image : null })));
}));
router.post('/sponsors', wrap(async (req, res) => {
  const s = parseSponsor(req.body);
  await query('INSERT INTO sponsors (name, link, active) VALUES (?,?,?)', [s.name, s.link, s.active]);
  res.status(201).json({ ok: true });
}));
router.put('/sponsors/:id', wrap(async (req, res) => {
  const { id } = await findSponsor(req);
  const s = parseSponsor(req.body);
  await query('UPDATE sponsors SET name = ?, link = ?, active = ? WHERE id = ?', [s.name, s.link, s.active, id]);
  res.json({ ok: true });
}));
router.post('/sponsors/:id/image', memory.single('file'), wrap(async (req, res) => {
  const old = await findSponsor(req);
  if (!req.file) throw new HttpError(400, 'Choose an image file.');
  const name = await saveImage(req.file.buffer, PUBLIC);
  await query('UPDATE sponsors SET image = ? WHERE id = ?', [name, old.id]);
  await removeFile(PUBLIC, old.image);
  res.json({ ok: true });
}));
router.delete('/sponsors/:id', wrap(async (req, res) => {
  const old = await findSponsor(req);
  await query('DELETE FROM sponsors WHERE id = ?', [old.id]);
  await removeFile(PUBLIC, old.image);
  res.json({ ok: true });
}));

module.exports = router;
