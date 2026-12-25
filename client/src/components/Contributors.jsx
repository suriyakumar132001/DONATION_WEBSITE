import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { api } from '../api.js';
import { useSite } from '../App.jsx';
import { useLang, inr } from '../i18n.jsx';
import { Heading, Reveal } from './ui.jsx';

export default function Contributors() {
  const { t } = useLang();
  const { site } = useSite();
  const [list, setList] = useState([]);
  useEffect(() => { api('/public/contributors').then(setList).catch(() => {}); }, [site.stats.verifiedTotal]);
  return (
    <section className="bg-gradient-to-b from-cream-dark to-cream">
      <div className="section">
        <Heading sub={t('contrib_note')}>{t('contrib_title')}</Heading>
        {list.length === 0 ? <p className="text-center text-maroon/70">{t('contrib_empty')}</p> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c, i) => (
              <Reveal key={i} delay={(i % 6) * 0.05}>
                <div className="card flex items-center gap-4 !p-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-maroon text-gold-light"><User size={22} /></span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{c.name || t('anonymous_devotee')}</p>
                    {c.city && <p className="truncate text-sm text-maroon/70">{c.city}</p>}
                    {c.amount != null && <p className="font-serif font-bold text-saffron-dark">{inr(c.amount)}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
