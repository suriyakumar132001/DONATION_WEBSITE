import { useState } from 'react';
import { Menu, X, Languages } from 'lucide-react';
import { useLang } from '../i18n.jsx';
import { useSite } from '../App.jsx';

export default function Navbar() {
  const { t, lang, setLang } = useLang();
  const { site } = useSite();
  const [open, setOpen] = useState(false);
  const links = [['#home', 'nav_home'], ['#about', 'nav_about'], ['#donation', 'nav_donation'], ['#gallery', 'nav_gallery'], ['#contact', 'nav_contact']];
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b-2 border-gold bg-maroon-dark/95 text-cream backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a href="#home" className="font-serif text-sm font-bold leading-tight text-gold-light sm:text-base">
          {site.settings.templeNameTa}
        </a>
        <nav className="hidden items-center gap-6 text-sm lg:flex">
          {links.map(([h, k]) => <a key={h} href={h} className="transition hover:text-gold-light">{t(k)}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setLang(lang === 'ta' ? 'en' : 'ta')} aria-label="Language"
            className="flex items-center gap-1 rounded-full border border-gold px-3 py-1 text-xs font-semibold text-gold-light hover:bg-gold hover:text-maroon-dark">
            <Languages size={14} />{lang === 'ta' ? 'English' : 'தமிழ்'}
          </button>
          <a href="#donation" className="btn btn-gold hidden !px-4 !py-1.5 sm:inline-flex">{t('donate_now')}</a>
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav className="space-y-1 border-t border-gold/40 bg-maroon-dark px-4 py-3 lg:hidden">
          {links.map(([h, k]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block py-2">{t(k)}</a>)}
        </nav>
      )}
    </header>
  );
}
