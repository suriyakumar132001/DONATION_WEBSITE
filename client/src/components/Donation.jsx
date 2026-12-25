import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Smartphone, ShieldCheck, QrCode, CheckCircle2, Loader2 } from 'lucide-react';
import { useSite } from '../App.jsx';
import { useLang, inr } from '../i18n.jsx';
import { api } from '../api.js';
import { Heading, Reveal } from './ui.jsx';

const PRESETS = [500, 1000, 2000, 5000, 10000, 15000, 25000];
const APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'];
const today = () => new Date().toISOString().slice(0, 10);

export default function Donation() {
  const { site, reload } = useSite();
  const { t, lang } = useLang();
  const s = site.settings;
  const suggested = s.suggestedAmount;
  const presets = useMemo(() => [...new Set([...PRESETS, suggested])].sort((a, b) => a - b), [suggested]);

  const [mode, setMode] = useState('preset');
  const [amount, setAmount] = useState(suggested);
  const [custom, setCustom] = useState('');
  const [proceeded, setProceeded] = useState(false);
  const [amtErr, setAmtErr] = useState(false);
  const payRef = useRef(null);

  const effective = mode === 'custom' ? Number(custom) : amount;
  const valid = Number.isInteger(effective) && effective > 0;

  const proceed = () => {
    if (!valid) { setAmtErr(true); return; }
    setAmtErr(false); setProceeded(true);
    setTimeout(() => payRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };

  return (
    <section id="donation" className="bg-gradient-to-b from-cream to-cream-dark">
      <div className="section">
        <Heading sub={t('fund_title_ta')}>{t('fund_title')}</Heading>

        <Reveal>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border-2 border-gold bg-gradient-to-br from-maroon to-maroon-dark p-8 text-center text-cream shadow-temple">
            <p className="font-display text-sm tracking-[0.3em] text-gold-light">{t('suggested')}</p>
            <p className="gold-text my-2 font-serif text-5xl font-bold sm:text-6xl">{inr(suggested)}</p>
            <p className="font-display tracking-[0.3em] text-saffron">{t('per_person')}</p>
            <div className="mx-auto my-5 h-px w-40 bg-gold/60" />
            <p className="leading-relaxed text-cream">{t('not_compulsory_ta')}</p>
            {lang === 'en' && <p className="mt-3 text-sm leading-relaxed text-cream/85">{t('not_compulsory_en')}</p>}
          </div>
        </Reveal>

        {/* Amount selection */}
        <Reveal className="mx-auto mt-10 max-w-3xl">
          <div className="card">
            <h3 className="mb-4 text-center font-serif text-xl font-bold text-maroon">{t('choose_amount')}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {presets.map((a) => {
                const sel = mode === 'preset' && amount === a;
                return (
                  <button key={a} type="button" onClick={() => { setMode('preset'); setAmount(a); setAmtErr(false); }} aria-pressed={sel}
                    className={`relative rounded-xl border-2 px-2 py-3 font-semibold transition ${sel ? 'border-maroon bg-maroon text-gold-light shadow-gold' : 'border-gold/60 bg-cream/50 text-maroon hover:border-saffron hover:bg-saffron/10'}`}>
                    {inr(a)}
                    {a === suggested && <span className="block text-[10px] font-medium uppercase tracking-wide text-saffron-dark">{sel ? <span className="text-saffron">{t('suggested_tag')}</span> : t('suggested_tag')}</span>}
                  </button>
                );
              })}
              <button type="button" onClick={() => { setMode('custom'); setAmtErr(false); }} aria-pressed={mode === 'custom'}
                className={`rounded-xl border-2 px-2 py-3 font-semibold transition ${mode === 'custom' ? 'border-maroon bg-maroon text-gold-light shadow-gold' : 'border-gold/60 bg-cream/50 text-maroon hover:border-saffron hover:bg-saffron/10'}`}>
                {t('custom')}
              </button>
            </div>
            {mode === 'custom' && (
              <div className="mt-4">
                <label className="label" htmlFor="custom-amt">{t('enter_amount')}</label>
                <input id="custom-amt" className="input" inputMode="numeric" type="number" min="1" step="1" value={custom} autoFocus
                  onChange={(e) => { setCustom(e.target.value); setAmtErr(false); }} placeholder="₹" />
              </div>
            )}
            <p className="mt-5 text-center text-lg">{t('selected_amount')}: <b className="font-serif text-2xl text-maroon">{valid ? inr(effective) : '—'}</b></p>
            {amtErr && <p role="alert" className="mt-2 text-center text-sm font-medium text-red-700">{t('amount_invalid')}</p>}
            <div className="mt-5 text-center"><button type="button" onClick={proceed} className="btn btn-gold w-full sm:w-auto sm:px-12">{t('proceed')}</button></div>
          </div>
        </Reveal>

        {proceeded && (
          <motion.div ref={payRef} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-10 max-w-4xl space-y-10">
            <PayPanel amount={effective} />
            <DonationForm amount={effective} onDone={reload} />
          </motion.div>
        )}
      </div>
    </section>
  );
}

function PayPanel({ amount }) {
  const { site } = useSite();
  const { t } = useLang();
  const s = site.settings;
  const [copied, setCopied] = useState(false);
  const upiLink = s.upiId ? `upi://pay?pa=${encodeURIComponent(s.upiId)}${s.upiName ? '&pn=' + encodeURIComponent(s.upiName) : ''}&am=${amount}&cu=INR` : '';
  const copy = async () => { try { await navigator.clipboard.writeText(s.upiId); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ } };
  return (
    <div className="overflow-hidden rounded-3xl border-2 border-gold bg-white shadow-temple">
      <div className="bg-maroon px-6 py-4 text-center"><h3 className="gold-text font-display text-xl font-bold tracking-wider">{t('scan_pay')}</h3></div>
      <div className="grid gap-8 p-6 md:grid-cols-2">
        <div className="text-center">
          <div className="mx-auto grid aspect-square max-w-xs place-items-center rounded-2xl border-4 border-double border-gold bg-white p-3">
            {s.qrImage ? <img src={s.qrImage} alt="UPI QR" className="h-full w-full object-contain" />
              : <div className="p-4 text-sm text-maroon/70"><QrCode className="mx-auto mb-2" size={48} />{t('qr_pending')}</div>}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {[...APPS, t('other_upi')].map((a) => <span key={a} className="rounded-full border border-gold bg-cream px-3 py-1 text-xs font-medium">{a}</span>)}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl bg-cream p-4">
            <p className="label">{t('selected_amount')}</p><p className="font-serif text-3xl font-bold text-maroon">{inr(amount)}</p>
          </div>
          <div>
            <p className="label">{t('upi_id')}</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 break-all rounded-lg border border-gold/50 bg-cream/50 px-3 py-2 text-sm">{s.upiId || t('upi_pending')}</code>
              {s.upiId && <button onClick={copy} className="btn btn-maroon !px-3 !py-2" aria-label={t('copy_upi')}>{copied ? <Check size={16} /> : <Copy size={16} />}<span className="hidden sm:inline">{copied ? t('copied') : t('copy_upi')}</span></button>}
            </div>
          </div>
          {s.upiName && <div><p className="label">{t('account_name')}</p><p className="font-medium">{s.upiName}</p></div>}
          {upiLink && <a href={upiLink} className="btn btn-gold w-full sm:hidden"><Smartphone size={18} />{t('pay_with_app')}</a>}
          <div className="rounded-xl border border-saffron/50 bg-saffron/10 p-4">
            <p className="mb-2 flex items-center gap-2 text-sm font-bold"><ShieldCheck size={16} />{t('how_to')}</p>
            <ol className="list-decimal space-y-1 pl-5 text-sm">{[1, 2, 3, 4, 5].map((n) => <li key={n}>{t('step' + n)}</li>)}</ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function DonationForm({ amount, onDone }) {
  const { t } = useLang();
  const [f, setF] = useState({ name: '', mobile: '', email: '', city: '', amount, txnId: '', paymentDate: today(), message: '', displayName: false, showAmount: false });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { setF((p) => ({ ...p, amount })); }, [amount]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErrors({}); setBusy(true);
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('screenshot', file);
    try { await api('/public/donations', { method: 'POST', form: fd }); setDone(true); onDone(); }
    catch (err) { setErrors({ ...err.fields, _form: err.message }); }
    finally { setBusy(false); }
  };

  if (done) return (
    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card border-2 border-gold text-center">
      <CheckCircle2 className="mx-auto text-green-700" size={52} />
      <h3 className="mt-3 font-serif text-2xl font-bold text-maroon">{t('thanks_ta')}</h3>
      <p className="mt-2">{t('thanks_en')}</p>
      <p className="mx-auto mt-4 max-w-xl rounded-lg bg-saffron/10 p-3 text-sm">{t('pending_note')}</p>
      <button className="btn btn-outline-dark mt-5" onClick={() => { setDone(false); setF({ ...f, txnId: '', message: '' }); setFile(null); }}>{t('submit_another')}</button>
    </motion.div>
  );

  const Field = ({ k, label, req, children }) => (
    <div>
      <label className="label" htmlFor={'f-' + k}>{t(label)} {req ? <span className="text-red-700">*</span> : <span className="font-normal normal-case text-maroon/50">({t('optional')})</span>}</label>
      {children}
      {errors[k] && <p role="alert" className="mt-1 text-xs font-medium text-red-700">{t(errors[k])}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} className="card" noValidate>
      <h3 className="font-serif text-2xl font-bold text-maroon">{t('form_title')}</h3>
      <p className="mb-5 mt-1 text-sm text-maroon/70">{t('form_note')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field k="name" label="f_name" req><input id="f-name" className="input" required maxLength={100} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field k="mobile" label="f_mobile" req><input id="f-mobile" className="input" required inputMode="tel" maxLength={15} value={f.mobile} onChange={set('mobile')} autoComplete="tel" /></Field>
        <Field k="email" label="f_email"><input id="f-email" type="email" className="input" maxLength={120} value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field k="city" label="f_city"><input id="f-city" className="input" maxLength={100} value={f.city} onChange={set('city')} /></Field>
        <Field k="amount" label="f_amount" req><input id="f-amount" type="number" min="1" step="1" className="input" required value={f.amount} onChange={set('amount')} /></Field>
        <Field k="txnId" label="f_txn" req><input id="f-txnId" className="input uppercase" required maxLength={40} value={f.txnId} onChange={set('txnId')} /></Field>
        <Field k="paymentDate" label="f_date" req><input id="f-paymentDate" type="date" className="input" required max={today()} value={f.paymentDate} onChange={set('paymentDate')} /></Field>
        <Field k="screenshot" label="f_shot"><input id="f-screenshot" type="file" accept="image/png,image/jpeg,image/webp" className="input" onChange={(e) => setFile(e.target.files[0] || null)} /></Field>
      </div>
      <div className="mt-4"><Field k="message" label="f_msg"><textarea id="f-message" rows={3} maxLength={500} className="input" value={f.message} onChange={set('message')} /></Field></div>
      <fieldset className="mt-5 rounded-xl border border-gold/50 bg-cream/50 p-4">
        <legend className="px-2 text-xs font-bold uppercase tracking-wide">{t('privacy_title')}</legend>
        <label className="flex items-start gap-2 text-sm"><input type="radio" name="vis" className="mt-1 accent-maroon" checked={!f.displayName} onChange={() => setF({ ...f, displayName: false, showAmount: false })} />{t('anonymous')}</label>
        <label className="mt-2 flex items-start gap-2 text-sm"><input type="radio" name="vis" className="mt-1 accent-maroon" checked={f.displayName} onChange={() => setF({ ...f, displayName: true })} />{t('show_name')}</label>
        {f.displayName && <label className="ml-6 mt-2 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-maroon" checked={f.showAmount} onChange={set('showAmount')} />{t('show_amt')}</label>}
      </fieldset>
      {errors._form && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{t(errors._form)}</p>}
      <button disabled={busy} className="btn btn-gold mt-5 w-full">{busy ? <><Loader2 className="animate-spin" size={18} />{t('submitting')}</> : t('submit')}</button>
    </form>
  );
}
