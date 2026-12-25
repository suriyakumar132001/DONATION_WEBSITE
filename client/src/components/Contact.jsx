import { Phone, MessageCircle, MapPin } from 'lucide-react';
import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';
import { Heading, Reveal } from './ui.jsx';

export default function Contact() {
  const { site } = useSite();
  const { t, lang } = useLang();
  const c = site.settings.contact;
  const digits = (v) => v.replace(/[^\d+]/g, '');
  const wa = c.whatsapp ? digits(c.whatsapp).replace(/^\+/, '').replace(/^(\d{10})$/, '91$1') : '';
  const rows = [['c_address', c.address], ['c_village', c.village], ['c_district', c.district], ['c_state', c.state], ['c_person', c.person], ['c_mobile', c.mobile], ['c_whatsapp', c.whatsapp]].filter(([, v]) => v);
  return (
    <section id="contact" className="pattern-bg text-cream">
      <div className="section">
        <Heading light sub={lang === 'ta' ? site.settings.templeNameTa : site.settings.templeNameEn}>{t('contact_title')}</Heading>
        <Reveal>
          <div className="mx-auto max-w-2xl rounded-2xl border border-gold/60 bg-maroon-dark/70 p-6">
            {rows.length === 0 ? <p className="text-center">{t('contact_pending')}</p> : (
              <dl className="space-y-3">{rows.map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5 sm:flex-row sm:gap-4"><dt className="w-40 shrink-0 text-sm uppercase tracking-wide text-gold-light">{t(k)}</dt><dd className="whitespace-pre-line">{v}</dd></div>
              ))}</dl>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {wa && <a className="btn btn-gold" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />{t('whatsapp_btn')}</a>}
              {c.mobile && <a className="btn btn-outline" href={`tel:${digits(c.mobile)}`}><Phone size={18} />{t('call_btn')}</a>}
              {c.mapsUrl && <a className="btn btn-outline" href={c.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={18} />{t('map_btn')}</a>}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
