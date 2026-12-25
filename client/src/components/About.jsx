import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';
import { Reveal, Heading } from './ui.jsx';
import { Flame, BookOpen, Sparkles, Hammer, Users, ScrollText } from 'lucide-react';

const SECTIONS = [['invitation', ScrollText], ['history', BookOpen], ['importance', Flame], ['kumbabishekam', Sparkles], ['renovation', Hammer], ['community', Users]];

export default function About() {
  const { site } = useSite();
  const { t, lang } = useLang();
  const { about, templeNameTa, templeNameEn } = site.settings;
  return (
    <section id="about" className="bg-white">
      <div className="section">
        <Heading sub={lang === 'ta' ? templeNameTa : templeNameEn}>{t('about_title')}</Heading>
        <div className="grid gap-6 md:grid-cols-2">
          {SECTIONS.map(([k, Icon], i) => {
            const txt = about[k]?.[lang] || about[k]?.en || '';
            if (!txt) return null;
            return (
              <Reveal key={k} delay={i * 0.06} className={i < 2 ? 'md:col-span-2' : ''}>
                <div className="card h-full transition hover:-translate-y-1 hover:shadow-gold">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-maroon text-gold-light"><Icon size={20} /></span>
                    <h3 className="font-serif text-xl font-bold text-maroon">{t('about_' + k)}</h3>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed text-maroon-dark/85">{txt}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
