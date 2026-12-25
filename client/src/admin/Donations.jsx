import { useCallback, useEffect, useState } from 'react';
import { Search, X, Eye } from 'lucide-react';
import { api, getToken } from '../api.js';
import { useLang, inr } from '../i18n.jsx';

const STATUS_STYLE = { PENDING: 'bg-amber-100 text-amber-800', VERIFIED: 'bg-green-100 text-green-800', REJECTED: 'bg-red-100 text-red-800' };

export default function Donations() {
  const { t } = useLang();
  const [flt, setFlt] = useState({ q: '', status: '', from: '', to: '' });
  const [rows, setRows] = useState([]);
  const [sel, setSel] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => {
    const p = new URLSearchParams(Object.entries(flt).filter(([, v]) => v));
    api('/admin/donations?' + p, { auth: true }).then(setRows).catch((e) => setErr(e.message));
  }, [flt]);
  useEffect(() => { const id = setTimeout(load, 250); return () => clearTimeout(id); }, [load]);

  return (
    <div>
      <div className="card mb-4 grid gap-3 !p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative"><Search size={16} className="absolute left-3 top-3 text-maroon/50" /><input className="input !pl-9" placeholder={t('a_search')} value={flt.q} onChange={(e) => setFlt({ ...flt, q: e.target.value })} /></div>
        <select className="input" value={flt.status} onChange={(e) => setFlt({ ...flt, status: e.target.value })}>
          <option value="">{t('a_all_status')}</option>
          {['PENDING', 'VERIFIED', 'REJECTED'].map((s) => <option key={s} value={s}>{t('s_' + s)}</option>)}
        </select>
        <input type="date" className="input" value={flt.from} onChange={(e) => setFlt({ ...flt, from: e.target.value })} aria-label={t('a_from')} />
        <input type="date" className="input" value={flt.to} onChange={(e) => setFlt({ ...flt, to: e.target.value })} aria-label={t('a_to')} />
      </div>
      {err && <p className="mb-3 text-red-700">{err}</p>}
      <div className="overflow-x-auto rounded-2xl border border-gold/40 bg-white shadow-temple">
        <table className="w-full text-left text-sm">
          <thead className="bg-maroon text-gold-light">
            <tr>{['a_date', 'a_name', 'a_mobile', 'a_amount', 'a_txn', 'a_status', ''].map((h, i) => <th key={i} className="whitespace-nowrap px-3 py-3">{h && t(h)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-maroon/60">{t('a_none')}</td></tr>}
            {rows.map((d) => (
              <tr key={d.id} className="border-t border-gold/20 hover:bg-cream/60">
                <td className="whitespace-nowrap px-3 py-2">{d.paymentDate}</td>
                <td className="px-3 py-2">{d.name}</td>
                <td className="px-3 py-2">{d.mobile}</td>
                <td className="whitespace-nowrap px-3 py-2 font-semibold">{inr(d.amount)}</td>
                <td className="px-3 py-2 font-mono text-xs">{d.txnId}</td>
                <td className="px-3 py-2"><span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[d.status]}`}>{t('s_' + d.status)}</span></td>
                <td className="px-3 py-2"><button className="btn btn-outline-dark !px-3 !py-1" onClick={() => setSel(d)}><Eye size={14} />{t('a_review')}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sel && <Detail d={sel} onClose={() => setSel(null)} onSaved={() => { setSel(null); load(); }} />}
    </div>
  );
}

function Detail({ d, onClose, onSaved }) {
  const { t } = useLang();
  const [remarks, setRemarks] = useState(d.remarks || '');
  const [img, setImg] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!d.hasScreenshot) return undefined;
    let url;
    fetch(`/api/admin/donations/${d.id}/screenshot`, { headers: { Authorization: 'Bearer ' + getToken() } })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => { url = URL.createObjectURL(b); setImg(url); })
      .catch(() => setMsg('Screenshot unavailable'));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [d]);
  const act = async (status) => {
    try { await api('/admin/donations/' + d.id, { method: 'PATCH', auth: true, body: { status, remarks } }); onSaved(); }
    catch (e) { setMsg(e.message); }
  };
  const rows = [['a_name', d.name], ['a_mobile', d.mobile], ['f_email', d.email], ['f_city', d.city], ['a_amount', inr(d.amount)],
    ['a_txn', d.txnId], ['a_date', d.paymentDate], ['f_msg', d.message],
    ['a_public', d.displayName ? (d.showAmount ? t('a_pub_both') : t('a_pub_name')) : t('anonymous')]];
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4" onClick={onClose}>
      <div className="card my-8 w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold">{t('a_review')} #{d.id}</h3>
          <button onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          {rows.map(([k, v]) => (v ? <div key={k}><dt className="label">{t(k)}</dt><dd className="break-words">{v}</dd></div> : null))}
        </dl>
        <div className="mt-4">
          <p className="label">{t('f_shot')}</p>
          {d.hasScreenshot ? (img ? <img src={img} alt="" className="max-h-80 rounded-lg border border-gold/40" /> : <p className="text-sm">…</p>) : <p className="text-sm text-maroon/60">—</p>}
        </div>
        <div className="mt-4">
          <label className="label" htmlFor="rem">{t('a_remarks')}</label>
          <textarea id="rem" rows={2} maxLength={500} className="input" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
        {msg && <p className="mt-2 text-sm text-red-700">{msg}</p>}
        <p className="mt-3 text-xs text-maroon/70">{t('a_verify_note')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn bg-green-700 text-white hover:bg-green-800" onClick={() => act('VERIFIED')}>{t('a_mark_verified')}</button>
          <button className="btn bg-red-700 text-white hover:bg-red-800" onClick={() => act('REJECTED')}>{t('a_mark_rejected')}</button>
          <button className="btn bg-amber-500 text-maroon-dark hover:bg-amber-400" onClick={() => act('PENDING')}>{t('a_keep_pending')}</button>
        </div>
      </div>
    </div>
  );
}
