import { motion } from 'framer-motion';

export const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay, ease: 'easeOut' }}>{children}</motion.div>
);

export const Divider = () => (
  <div className="my-4 flex items-center justify-center gap-3 text-gold">
    <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold" />
    <span className="text-xl">❖</span>
    <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold" />
  </div>
);

export const Heading = ({ children, sub, light }) => (
  <Reveal className="mb-10 text-center">
    <h2 className={`font-serif text-3xl font-bold sm:text-4xl ${light ? 'gold-text' : 'text-maroon'}`}>{children}</h2>
    {sub && <p className={`mt-2 ${light ? 'text-cream/80' : 'text-maroon/70'}`}>{sub}</p>}
    <Divider />
  </Reveal>
);
