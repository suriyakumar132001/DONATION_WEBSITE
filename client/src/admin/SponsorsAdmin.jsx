import { useEffect, useState } from 'react';
import { Upload, Trash2, Plus } from 'lucide-react';
import { api } from '../api.js';
import { useLang } from '../i18n.jsx';

function Row({ s, run }) {
  const { t } = useLang();
  const [name, setName] = useState(s.name);
  const [link, setLink] = useState(s.link);
  const url = '/admin/sponsors/' + s.id;
  const save = (active) => run(() => api(url, { method: 'PUT', auth: true, body: { name, link, active } }));
  const upload = (file) => {
    if (!file) return;
    const form = new FormData(); form.append('file', file);
    run(() => api(url + '/image', { method: 'POST', auth: true, form }));
  };
  return (
    <div className="grid gap-3 rounded-lg border border-gold/40 p-3 md:grid-cols-[6rem_1fr_1fr_auto] md:items-end">
      <div className="grid h-20 place-items-center rounded border border-dashed border-gold">
        {s.image ? <img src={s.image} alt="" className="h-full max-w-full object-contain" /> : <span className="text-maroon/50">—</span>}
      </div>
      <label className="label">{t('a_name')}<input className="input" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} /></label>
      <label className="label">{t('a_sp_link')}<input className="input" value={link} maxLength={500} onChange={(e) => setLink(e.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn btn-outline-dark cursor-pointer !px-3 !py-2"><Upload size={16} />{t('a_upload')}
          <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} /></label>
        <button type="button" className="btn btn-maroon !px-3 !py-2" onClick={() => save(s.active)}>{t('a_save')}</button>
        <button type="button" className={`btn !px-3 !py-2 ${s.active ? 'btn-gold' : 'btn-outline-dark'}`} onClick={() => save(!s.active)}>{t(s.active ? 'a_sp_hide' : 'a_sp_show')}</button>
        <button type="button" className="btn btn-outline-dark !px-3 !py-2" aria-label="Delete"
          onClick={() => window.confirm(t('a_sp_del')) && run(() => api(url, { method: 'DELETE', auth: true }))}><Trash2 size={16} /></button>
      </div>
    </div>
  );
}

export default function SponsorsAdmin({ flash }) {
  const { t } = useLang();
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const load = async () => setList(await api('/admin/sponsors', { auth: true }));
  useEffect(() => { load().catch((x) => flash(t(x.message))); }, []);
  const run = async (fn) => {
    try { await fn(); await load(); flash(t('a_saved')); return true; } catch (x) { flash(t(x.message)); return false; }
  };
  const add = async (e) => {
    e.preventDefault();
    if (await run(() => api('/admin/sponsors', { method: 'POST', auth: true, body: { name, link: '', active: false } }))) setName('');
  };
  return (
    <div className="card space-y-3">
      <h3 className="font-serif text-lg font-bold">{t('sponsors_title')}</h3>
      <p className="text-sm text-maroon/70">{t('a_sp_note')}</p>
      {list.map((s) => <Row key={s.id} s={s} run={run} />)}
      <form onSubmit={add} className="flex flex-wrap items-end gap-3">
        <label className="label flex-1">{t('a_sp_new')}<input className="input" required value={name} maxLength={100} onChange={(e) => setName(e.target.value)} /></label>
        <button className="btn btn-maroon"><Plus size={16} />{t('a_sp_add')}</button>
      </form>
    </div>
  );
}
