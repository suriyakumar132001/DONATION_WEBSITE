import { useEffect, useState } from 'react';
import { LogOut, Languages } from 'lucide-react';
import { api, getToken, setToken } from '../api.js';
import { useLang } from '../i18n.jsx';
import Donations from './Donations.jsx';
import Reports from './Reports.jsx';
import Content from './Content.jsx';

export default function Admin() {
  const { t, lang, setLang } = useLang();
  const [authed, setAuthed] = useState(!!getToken());
  const [tab, setTab] = useState('donations');
  useEffect(() => {
    const h = () => setAuthed(false);
    window.addEventListener('admin-logout', h);
    return () => window.removeEventListener('admin-logout', h);
  }, []);
  if (!authed) return <Login onOk={() => setAuthed(true)} />;
  const tabs = [['donations', 'a_donations'], ['reports', 'a_reports'], ['content', 'a_content']];
  return (
    <div className="min-h-screen bg-cream">
      <header className="no-print bg-maroon-dark text-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <h1 className="font-serif text-lg font-bold text-gold-light">{t('a_title')}</h1>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'ta' ? 'en' : 'ta')} className="flex items-center gap-1 rounded-full border border-gold px-3 py-1 text-xs"><Languages size={14} />{lang === 'ta' ? 'English' : 'தமிழ்'}</button>
            <button onClick={() => { setToken(null); setAuthed(false); }} className="flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-maroon-dark"><LogOut size={14} />{t('a_logout')}</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 px-4">
          {tabs.map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-t-lg px-4 py-2 text-sm font-medium ${tab === k ? 'bg-cream text-maroon' : 'text-cream/80 hover:text-gold-light'}`}>{t(l)}</button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        {tab === 'donations' && <Donations />}
        {tab === 'reports' && <Reports />}
        {tab === 'content' && <Content />}
      </main>
    </div>
  );
}

function Login({ onOk }) {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const r = await api('/admin/login', { method: 'POST', body: { email, password } }); setToken(r.token); onOk(); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="pattern-bg grid min-h-screen place-items-center p-4">
      <form onSubmit={go} className="card w-full max-w-sm border-2 border-gold">
        <h1 className="text-center font-serif text-2xl font-bold text-maroon">{t('a_login')}</h1>
        <div className="mt-5 space-y-4">
          <div><label className="label" htmlFor="em">{t('a_email')}</label><input id="em" className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="label" htmlFor="pw">{t('a_password')}</label><input id="pw" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {err && <p role="alert" className="text-sm font-medium text-red-700">{t(err)}</p>}
          <button className="btn btn-gold w-full" disabled={busy}>{t('a_signin')}</button>
        </div>
      </form>
    </div>
  );
}
