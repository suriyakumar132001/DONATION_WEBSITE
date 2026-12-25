import { motion } from 'framer-motion';
import { Heart, Images, Phone } from 'lucide-react';
import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';

export default function Hero() {
  const { site } = useSite();
  const { t, lang } = useLang();
  const img = site.settings.heroImage;
  return (
    <section id="home" className="pattern-bg relative flex min-h-screen items-center justify-center overflow-hidden pt-16 text-center text-cream">
      {img && <img src={img} alt={site.settings.templeNameEn} className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-b from-maroon-dark/80 via-maroon/60 to-maroon-dark/90" />
      {[10, 25, 45, 62, 78, 90].map((l, i) => <span key={l} className="ember" style={{ left: l + '%', bottom: 40 + (i % 3) * 60, animationDelay: i * 0.9 + 's' }} />)}
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-16">
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl text-gold">ॐ</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="mt-2 font-serif text-3xl font-bold leading-snug text-gold-light sm:text-5xl">{site.settings.templeNameTa}</motion.h1>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="mt-3 font-display text-lg tracking-[0.25em] sm:text-2xl">{site.settings.templeNameEn.toUpperCase()}</motion.h2>
        <div className="mx-auto my-6 h-1 w-40 rounded bg-gradient-to-r from-transparent via-gold to-transparent" />
        <motion.h3 initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 }}
          className="gold-text font-display text-2xl font-bold sm:text-4xl">{t('hero_heading')}</motion.h3>
        <p className="mx-auto mt-6 max-w-3xl text-lg font-medium text-saffron sm:text-xl">{t('hero_msg_ta')}</p>
        {lang === 'en' && <p className="mx-auto mt-3 max-w-3xl text-cream/90">{t('hero_msg_en')}</p>}
        <p className="mx-auto mt-6 inline-block rounded-full border border-gold/60 bg-maroon-dark/50 px-5 py-2 text-sm text-gold-light">
          {t('suggested')}: ₹{site.settings.suggestedAmount.toLocaleString('en-IN')} · {lang === 'ta' ? 'கட்டாயமில்லை' : 'Not compulsory'}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#donation" className="btn btn-gold"><Heart size={18} />{t('donate_now')}</a>
          <a href="#gallery" className="btn btn-outline"><Images size={18} />{t('view_photos')}</a>
          <a href="#contact" className="btn btn-outline"><Phone size={18} />{t('contact_committee')}</a>
        </div>
      </div>
      <div className="pattern-band absolute inset-x-0 bottom-0" />
    </section>
  );
}
