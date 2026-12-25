import { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useSite } from '../App.jsx';
import { useLang } from '../i18n.jsx';
import { Heading } from './ui.jsx';

const CATS = ['temple', 'swamy', 'renovation', 'preparation', 'events'];

export default function Gallery() {
  const { site } = useSite();
  const { t } = useLang();
  const [cat, setCat] = useState('all');
  const [idx, setIdx] = useState(null);
  const [zoom, setZoom] = useState(false);
  const list = site.gallery.filter((g) => cat === 'all' || g.category === cat);
  const close = () => { setIdx(null); setZoom(false); };
  const step = useCallback((d) => { setZoom(false); setIdx((i) => (i + d + list.length) % list.length); }, [list.length]);

  useEffect(() => {
    if (idx === null) return;
    const h = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [idx, step]);

  return (
    <section id="gallery" className="bg-white">
      <div className="section">
        <Heading>{t('gallery_title')}</Heading>
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {['all', ...CATS].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${cat === c ? 'border-maroon bg-maroon text-gold-light' : 'border-gold text-maroon hover:bg-gold/20'}`}>
              {c === 'all' ? t('all') : t('cat_' + c)}
            </button>
          ))}
        </div>
        {list.length === 0 ? <p className="py-10 text-center text-maroon/70">{t('gallery_empty')}</p> : (
          <motion.div layout className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {list.map((g, i) => (
              <motion.button layout key={g.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setIdx(i)}
                className={`group relative overflow-hidden rounded-xl border-2 border-gold/50 ${i % 5 === 0 ? 'row-span-2 aspect-[3/4]' : 'aspect-square'}`}>
                <img src={g.url} alt={g.caption || t('cat_' + g.category)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 grid place-items-center bg-maroon/0 text-white opacity-0 transition group-hover:bg-maroon/50 group-hover:opacity-100"><ZoomIn /></span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>
      <AnimatePresence>
        {idx !== null && list[idx] && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={close} role="dialog" aria-modal="true">
            <button className="absolute right-4 top-4 text-white" onClick={close} aria-label="Close"><X size={32} /></button>
            {list.length > 1 && <>
              <button className="absolute left-2 text-white sm:left-6" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous"><ChevronLeft size={40} /></button>
              <button className="absolute right-2 text-white sm:right-6" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next"><ChevronRight size={40} /></button>
            </>}
            <motion.figure key={list[idx].id} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-h-full max-w-full overflow-auto" onClick={(e) => e.stopPropagation()}>
              <img src={list[idx].url} alt={list[idx].caption || ''} onClick={() => setZoom(!zoom)}
                className={`mx-auto rounded-lg transition-transform duration-300 ${zoom ? 'max-w-none scale-150 cursor-zoom-out' : 'max-h-[80vh] cursor-zoom-in'}`} />
              {list[idx].caption && <figcaption className="mt-2 text-center text-sm text-white">{list[idx].caption}</figcaption>}
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
