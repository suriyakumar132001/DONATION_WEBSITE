const express = require('express');
const { z } = require('zod');
const { query } = require('../lib/db');
const { getSettings } = require('../lib/settings');
const { computeStats } = require('../lib/stats');
const { HttpError, PRIVATE, PUBLIC, memory, saveImage, removeFile, wrap } = require('../lib/util');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const submitLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 15, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again later.' } });

router.get('/site', wrap(async (_req, res) => {
  const settings = await getSettings();
  const stats = await computeStats(settings);
  const { rows } = await query('SELECT id, category, caption, file FROM gallery ORDER BY id DESC');
  const sponsors = (await query('SELECT id, name, link, image FROM sponsors WHERE active = true ORDER BY id')).rows;
  res.json({
    sponsors: sponsors.map((s) => ({ ...s, image: s.image ? '/uploads/' + s.image : null })),
    settings,
    stats,
    gallery: rows.map((g) => ({ id: g.id, category: g.category, caption: g.caption, url: '/uploads/' + g.file })),
  });
}));

// Only verified donations; name/amount shown solely with the donor's consent.
router.get('/contributors', wrap(async (_req, res) => {
  const { rows } = await query(
    "SELECT name, city, amount, display_name, show_amount FROM donations WHERE status = 'VERIFIED' ORDER BY verified_at DESC, id DESC");
  res.json(rows.slice(0, 30).map((d) => ({
    name: d.display_name ? d.name : null,
    city: d.display_name ? d.city || null : null,
    amount: d.show_amount ? Number(d.amount) : null,
  })));
}));

const bool = z.preprocess((v) => v === true || v === 'true' || v === 'on' || v === '1', z.boolean());
const clean = (max) => z.string().trim().max(max).optional().transform((v) => v || null);

const donationSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  mobile: z.string().trim().transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''))
    .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number'),
  email: z.string().trim().max(120).optional().transform((v) => v || null)
    .refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email'),
  city: clean(100),
  amount: z.coerce.number().int('Amount must be a whole number').positive('Amount must be greater than zero').max(10000000),
  txnId: z.string().trim().transform((v) => v.toUpperCase())
    .refine((v) => /^[A-Z0-9]{6,40}$/.test(v), 'Enter a valid UPI transaction ID (letters/numbers, 6-40 chars)'),
  paymentDate: z.string().trim().refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)), 'Enter a valid payment date')
    .refine((v) => Date.parse(v) <= Date.now() + 24 * 3600 * 1000, 'Payment date cannot be in the future'),
  message: clean(500),
  displayName: bool,
  showAmount: bool,
});

router.post('/donations', submitLimiter, memory.single('screenshot'), wrap(async (req, res) => {
  const parsed = donationSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = {};
    for (const i of parsed.error.issues) errors[i.path[0]] = i.message;
    return res.status(400).json({ error: 'Please correct the highlighted fields.', errors });
  }
  const d = parsed.data;

  const dup = await query('SELECT id FROM donations WHERE txn_id = $1', [d.txnId]);
  if (dup.rows.length) return res.status(409).json({ error: 'This transaction ID has already been submitted.', errors: { txnId: 'This transaction ID has already been submitted.' } });

  const shot = req.file ? await saveImage(req.file.buffer, PRIVATE) : null;
  try {
    // Status is ALWAYS PENDING on submission - only an admin can verify.
    await query(
      `INSERT INTO donations (name, mobile, email, city, amount, txn_id, payment_date, screenshot, message, display_name, show_amount, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'PENDING')`,
      [d.name, d.mobile, d.email, d.city, d.amount, d.txnId, d.paymentDate, shot, d.message, d.displayName, d.showAmount]);
  } catch (e) {
    await removeFile(PRIVATE, shot);
    if (e.code === '23505') return res.status(409).json({ error: 'This transaction ID has already been submitted.', errors: { txnId: 'This transaction ID has already been submitted.' } });
    throw e;
  }
  res.status(201).json({ ok: true, status: 'PENDING' });
}));

module.exports = router;
