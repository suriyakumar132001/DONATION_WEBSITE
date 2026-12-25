const { query } = require('./db');

// Aggregates in JS: simple, portable, and fine at temple scale.
async function computeStats(settings) {
  const { rows } = await query('SELECT status, amount, mobile FROM donations');
  let verifiedTotal = 0;
  const contributors = new Set();
  for (const r of rows) {
    if (r.status === 'VERIFIED') { verifiedTotal += Number(r.amount); contributors.add(r.mobile); }
  }
  const target = Number(settings.targetAmount) || 0;
  const percent = target > 0 ? Math.min(100, (verifiedTotal / target) * 100) : 0;
  return {
    target,
    verifiedTotal,
    contributors: contributors.size,
    remaining: target > 0 ? Math.max(0, target - verifiedTotal) : 0,
    percent: Math.round(percent * 10) / 10,
  };
}

module.exports = { computeStats };
