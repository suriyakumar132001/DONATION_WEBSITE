import { motion } from 'framer-motion';
import { useSite } from '../App.jsx';
import { useLang, inr } from '../i18n.jsx';
import { Heading, Reveal } from './ui.jsx';

export default function Progress() {
  const { site } = useSite();
  const { t } = useLang();
  const s = site.stats;
  const items = [
    ['target', s.target > 0 ? inr(s.target) : '—'], ['verified_total', inr(s.verifiedTotal)],
    ['contributors', s.contributors.toLocaleString('en-IN')], ['remaining', s.target > 0 ? inr(s.remaining) : '—'],
  ];
  return (
    <section className="pattern-bg text-cream">
      <div className="section !py-14">
        <Heading light sub={t('prog_note')}>{t('prog_title')}</Heading>
        <Reveal>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {items.map(([k, v]) => (
              <div key={k} className="rounded-xl border border-gold/50 bg-maroon-dark/60 p-4 text-center">
                <p className="text-xs uppercase tracking-wider text-gold-light">{t(k)}</p>
                <p className="mt-1 font-serif text-2xl font-bold sm:text-3xl">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <div className="mb-2 flex justify-between text-sm"><span>{t('progress')}</span><span className="font-bold text-gold-light">{s.target > 0 ? s.percent + '%' : '—'}</span></div>
            <div className="h-5 overflow-hidden rounded-full border border-gold bg-maroon-dark" role="progressbar" aria-valuenow={s.percent} aria-valuemin={0} aria-valuemax={100}>
              <motion.div className="h-full rounded-full bg-gradient-to-r from-saffron via-gold to-gold-light" initial={{ width: 0 }}
                whileInView={{ width: s.percent + '%' }} viewport={{ once: true }} transition={{ duration: 1.6, ease: 'easeOut' }} />
            </div>
            {s.target <= 0 && <p className="mt-2 text-center text-sm text-cream/70">{t('target_not_set')}</p>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
