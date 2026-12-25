import { Link } from 'react-router-dom';
import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';

export default function Footer() {
  const { site } = useSite();
  const { t } = useLang();
  const links = [['/#home', 'nav_home'], ['/#about', 'nav_about'], ['/#donation', 'nav_donation'], ['/#gallery', 'nav_gallery'], ['/#contact', 'nav_contact']];
  return (
    <footer className="bg-maroon-dark text-cream">
      <div className="pattern-band" />
      <div className="mx-auto max-w-6xl px-4 py-10 text-center">
        <p className="font-serif text-xl font-bold text-gold-light">{site.settings.templeNameTa}</p>
        <p className="mt-1 font-display tracking-widest">{site.settings.templeNameEn}</p>
        <p className="mt-1 text-sm text-cream/80">{t('footer_sub')}</p>
        <p className="mx-auto mt-4 max-w-xl italic text-saffron">"{t('footer_tag')}"</p>
        <nav className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {links.map(([h, k]) => <a key={k} href={h} className="hover:text-gold-light">{t(k)}</a>)}
          <Link to="/privacy" className="hover:text-gold-light">{t('nav_privacy')}</Link>
        </nav>
        <p className="mt-6 text-xs text-cream/60">© 2026–2027 {site.settings.templeNameEn}. {t('rights')}</p>
      </div>
    </footer>
  );
}
