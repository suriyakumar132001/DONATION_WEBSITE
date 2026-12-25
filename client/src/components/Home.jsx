import { useEffect } from 'react';
import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';
import Navbar from './Navbar.jsx';
import Hero from './Hero.jsx';
import About from './About.jsx';
import Donation from './Donation.jsx';
import Progress from './Progress.jsx';
import Gallery from './Gallery.jsx';
import Contributors from './Contributors.jsx';
import Sponsors from './Sponsors.jsx';
import Contact from './Contact.jsx';
import Footer from './Footer.jsx';

export default function Home() {
  const { site, error } = useSite();
  const { lang } = useLang();
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  if (error) return <div className="p-10 text-center text-maroon">{error}</div>;
  if (!site) return <div className="grid min-h-screen place-items-center bg-maroon text-3xl text-gold">ॐ</div>;
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Progress />
        <About />
        <Donation />
        <Gallery />
        <Contributors />
        <Sponsors />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
