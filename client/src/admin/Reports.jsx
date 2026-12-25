import { useEffect, useState } from 'react';
import { FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { api, downloadFile } from '../api.js';
import { useLang, inr } from '../i18n.jsx';

function Table({ title, rows }) {
  const { t } = useLang();
  return (
    <div className="card !p-4">
      <h3 className="mb-2 font-serif text-lg font-bold">{t(title)}</h3>
      <table className="w-full text-sm">
        <thead><tr className="text-left text-maroon/70"><th>{t('a_period')}</th><th>{t('a_count')}</th><th className="text-right">{t('a_amount')}</th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={3} className="py-3 text-maroon/60">{t('a_none')}</td></tr>}
          {rows.map((x) => (
            <tr key={x.period} className="border-t border-gold/20"><td className="py-1">{x.period}</td><td>{x.count}</td><td className="text-right font-semibold">{inr(x.total)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Reports() {
  const { t } = useLang();
  const [range, setRange] = useState({ from: '', to: '' });
  const [r, setR] = useState(null);
  const qs = new URLSearchParams(Object.entries(range).filter(([, v]) => v)).toString();
  useEffect(() => { api('/admin/reports?' + qs, { auth: true }).then(setR).catch(() => {}); }, [qs]);
  const cards = r && [
    ['a_ver_total', inr(r.verified.total), r.verified.count], ['a_pend_total', inr(r.pending.total), r.pending.count],
    ['a_rej_total', inr(r.rejected.total), r.rejected.count], ['contributors', r.contributors, null],
  ];
  return (
    <div>
      <div className="no-print card mb-4 flex flex-wrap items-end gap-3 !p-4">
        <div><label className="label">{t('a_from')}</label><input type="date" className="input" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></div>
        <div><label className="label">{t('a_to')}</label><input type="date" className="input" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></div>
        <button className="btn btn-outline-dark" onClick={() => downloadFile('/admin/export/xlsx?' + qs, 'donations.xlsx')}><FileSpreadsheet size={16} />Excel</button>
        <button className="btn btn-outline-dark" onClick={() => downloadFile('/admin/export/pdf?' + qs, 'donations.pdf')}><FileText size={16} />PDF</button>
        <button className="btn btn-maroon" onClick={() => window.print()}><Printer size={16} />{t('a_print')}</button>
      </div>
      {r && (
        <>
          <h2 className="mb-3 hidden font-serif text-xl font-bold print:block">Sudalaimadan Swamy Temple – {range.from || '…'} → {range.to || '…'}</h2>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map(([k, v, c]) => (
              <div key={k} className="card !p-4">
                <p className="label">{t(k)}</p>
                <p className="font-serif text-2xl font-bold text-maroon">{v}</p>
                {c !== null && <p className="text-xs text-maroon/60">{c} {t('a_entries')}</p>}
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2"><Table title="a_daily" rows={r.daily} /><Table title="a_monthly" rows={r.monthly} /></div>
          <p className="mt-3 text-xs text-maroon/60">{t('a_report_note')}</p>
        </>
      )}
    </div>
  );
}
