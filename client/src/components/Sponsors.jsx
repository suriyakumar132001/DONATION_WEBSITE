import { Megaphone, Phone } from 'lucide-react';
import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';
import { Heading, Reveal } from './ui.jsx';

export default function Sponsors() {
  const { site } = useSite();
  const { t } = useLang();
  const list = site.sponsors || [];
  return (
    <section id="sponsors" className="bg-white">
      <div className="section">
        {list.length > 0 && (
          <>
            <Heading sub={t('sponsors_note')}>{t('sponsors_title')}</Heading>
            <div className="mb-10 flex flex-wrap justify-center gap-6">
              {list.map((s) => {
                const card = (
                  <div className="card flex h-full flex-col items-center justify-center gap-3 text-center transition hover:-translate-y-1 hover:shadow-gold">
                    {s.image && <img src={s.image} alt="" loading="lazy" className="h-32 w-full object-contain" />}
                    <p className="font-serif text-lg font-bold text-maroon">{s.name}</p>
                  </div>
                );
                return (
                  <Reveal key={s.id} className="w-full sm:w-64">
                    {s.link ? <a href={s.link} target="_blank" rel="sponsored noopener noreferrer" className="block h-full">{card}</a> : card}
                  </Reveal>
                );
              })}
            </div>
          </>
        )}
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-gold bg-cream/50 p-8 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-maroon text-gold-light"><Megaphone size={22} /></span>
            <h3 className="font-serif text-2xl font-bold text-maroon">{t('advertise_title')}</h3>
            <p className="leading-relaxed text-maroon-dark/85">{t('advertise_text')}</p>
            <a href="#contact" className="btn btn-maroon"><Phone size={18} />{t('contact_committee')}</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
