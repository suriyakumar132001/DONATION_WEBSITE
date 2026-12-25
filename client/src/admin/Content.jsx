import { useEffect, useRef, useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { useLang } from '../i18n.jsx';
import SponsorsAdmin from './SponsorsAdmin.jsx';

const SECS = ['invitation', 'history', 'importance', 'kumbabishekam', 'renovation', 'community'];
const CATS = ['temple', 'swamy', 'renovation', 'preparation', 'events'];

function T({ label, v, on, type = 'text' }) {
  const { t } = useLang();
  return <div><label className="label">{t(label)}</label><input className="input" type={type} value={v ?? ''} onChange={(e) => on(e.target.value)} /></div>;
}
const TA = ({ label, v, on }) => <div><label className="label">{label}</label><textarea rows={4} className="input" value={v} onChange={(e) => on(e.target.value)} /></div>;

function ImgCard({ title, note, src, onUpload, onDelete }) {
  const { t } = useLang();
  const ref = useRef();
  return (
    <div className="card">
      <h3 className="font-serif text-lg font-bold">{title}</h3>
      {note && <p className="text-xs text-maroon/70">{note}</p>}
      <div className="my-3 grid h-40 place-items-center overflow-hidden rounded-lg border border-dashed border-gold bg-cream/50">
        {src ? <img src={src} alt="" className="h-full object-contain" /> : <span className="text-sm text-maroon/50">—</span>}
      </div>
      <input ref={ref} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { onUpload(e.target.files[0]); e.target.value = ''; }} />
      <div className="flex gap-2">
        <button type="button" className="btn btn-maroon !py-2" onClick={() => ref.current.click()}><Upload size={16} />{t('a_upload')}</button>
        {src && <button type="button" className="btn btn-outline-dark !py-2" aria-label="Remove" onClick={onDelete}><Trash2 size={16} /></button>}
      </div>
    </div>
  );
}

function GalleryAdmin({ gallery, reload, flash }) {
  const { t } = useLang();
  const [cat, setCat] = useState('temple');
  const [caption, setCaption] = useState('');
  const ref = useRef();
  const add = async (file) => {
    if (!file) return;
    const form = new FormData(); form.append('file', file); form.append('category', cat); form.append('caption', caption);
    try { await api('/admin/gallery', { method: 'POST', auth: true, form }); setCaption(''); reload(); } catch (x) { flash(t(x.message)); }
  };
  return (
    <div className="card">
      <h3 className="font-serif text-lg font-bold">{t('gallery_title')}</h3>
      <div className="my-3 flex flex-wrap items-end gap-3">
        <div><label className="label">{t('a_category')}</label>
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c} value={c}>{t('cat_' + c)}</option>)}</select></div>
        <div className="min-w-[200px] flex-1"><label className="label">{t('a_caption')}</label><input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={200} /></div>
        <input ref={ref} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { add(e.target.files[0]); e.target.value = ''; }} />
        <button type="button" className="btn btn-maroon" onClick={() => ref.current.click()}><Upload size={16} />{t('a_upload')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {gallery.map((g) => (
          <div key={g.id} className="relative overflow-hidden rounded-lg border border-gold/40">
            <img src={g.url} alt="" className="aspect-square w-full object-cover" />
            <span className="absolute left-1 top-1 rounded bg-maroon/80 px-1 text-[10px] text-gold-light">{t('cat_' + g.category)}</span>
            <button type="button" className="absolute right-1 top-1 rounded bg-red-700 p-1 text-white" aria-label="Delete"
              onClick={async () => { if (window.confirm(t('a_confirm_del'))) { await api('/admin/gallery/' + g.id, { method: 'DELETE', auth: true }); reload(); } }}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Password({ flash }) {
  const { t } = useLang();
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const go = async (e) => {
    e.preventDefault();
    try { await api('/admin/password', { method: 'POST', auth: true, body: { current: cur, next: nw } }); setCur(''); setNw(''); flash(t('a_saved')); }
    catch (x) { flash(t(x.message)); }
  };
  return (
    <form onSubmit={go} className="card grid gap-3 sm:grid-cols-3 sm:items-end">
      <T label="a_cur_pw" type="password" v={cur} on={setCur} />
      <T label="a_new_pw" type="password" v={nw} on={setNw} />
      <button className="btn btn-maroon">{t('a_change_pw')}</button>
    </form>
  );
}

export default function Content() {
  const { t } = useLang();
  const [s, setS] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [msg, setMsg] = useState('');
  const load = async () => {
    const [a, b] = await Promise.all([api('/admin/settings', { auth: true }), api('/public/site')]);
    setS(a.settings); setGallery(b.gallery);
  };
  useEffect(() => { load(); }, []);
  if (!s) return null;
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 4000); };
  const set = (k, v) => setS({ ...s, [k]: v });
  const save = async (e) => {
    e.preventDefault();
    const { templeNameTa, templeNameEn, suggestedAmount, targetAmount, upiId, upiName, about, contact } = s;
    try {
      setS(await api('/admin/settings', { method: 'PUT', auth: true, body: { templeNameTa, templeNameEn, suggestedAmount, targetAmount, upiId, upiName, about, contact } }));
      flash(t('a_saved'));
    } catch (x) { flash(t(x.message)); }
  };
  const upload = async (kind, file) => {
    if (!file) return;
    const form = new FormData(); form.append('file', file);
    try { await api('/admin/upload/' + kind, { method: 'POST', auth: true, form }); await load(); flash(t('a_saved')); } catch (x) { flash(t(x.message)); }
  };
  const del = async (kind) => { await api('/admin/upload/' + kind, { method: 'DELETE', auth: true }); load(); };

  return (
    <div className="space-y-6">
      {msg && <p role="status" className="fixed bottom-4 right-4 z-50 rounded-lg bg-maroon px-4 py-2 text-gold-light shadow-lg">{msg}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <ImgCard title={t('a_hero')} src={s.heroImage} onUpload={(f) => upload('hero', f)} onDelete={() => del('hero')} />
        <ImgCard title={t('a_qr')} note={t('a_qr_note')} src={s.qrImage} onUpload={(f) => upload('qr', f)} onDelete={() => del('qr')} />
      </div>
      <form onSubmit={save} className="space-y-6">
        <div className="card grid gap-4 sm:grid-cols-2">
          <T label="a_name_ta" v={s.templeNameTa} on={(v) => set('templeNameTa', v)} />
          <T label="a_name_en" v={s.templeNameEn} on={(v) => set('templeNameEn', v)} />
          <T label="a_suggested" type="number" v={s.suggestedAmount} on={(v) => set('suggestedAmount', v)} />
          <T label="a_target" type="number" v={s.targetAmount} on={(v) => set('targetAmount', v)} />
          <T label="upi_id" v={s.upiId} on={(v) => set('upiId', v)} />
          <T label="account_name" v={s.upiName} on={(v) => set('upiName', v)} />
        </div>
        <div className="card space-y-4">
          <h3 className="font-serif text-lg font-bold">{t('about_title')}</h3>
          {SECS.map((k) => (
            <div key={k} className="grid gap-3 md:grid-cols-2">
              <TA label={t('about_' + k) + ' (தமிழ்)'} v={s.about[k].ta} on={(v) => setS({ ...s, about: { ...s.about, [k]: { ...s.about[k], ta: v } } })} />
              <TA label={t('about_' + k) + ' (English)'} v={s.about[k].en} on={(v) => setS({ ...s, about: { ...s.about, [k]: { ...s.about[k], en: v } } })} />
            </div>
          ))}
        </div>
        <div className="card grid gap-4 sm:grid-cols-2">
          <h3 className="font-serif text-lg font-bold sm:col-span-2">{t('contact_title')}</h3>
          {[['address', 'c_address'], ['village', 'c_village'], ['district', 'c_district'], ['state', 'c_state'], ['person', 'c_person'], ['mobile', 'c_mobile'], ['whatsapp', 'c_whatsapp'], ['mapsUrl', 'a_maps']].map(([k, l]) => (
            <T key={k} label={l} v={s.contact[k]} on={(v) => setS({ ...s, contact: { ...s.contact, [k]: v } })} />
          ))}
        </div>
        <button className="btn btn-gold">{t('a_save')}</button>
      </form>
      <GalleryAdmin gallery={gallery} reload={load} flash={flash} />
      <SponsorsAdmin flash={flash} />
      <Password flash={flash} />
    </div>
  );
}
