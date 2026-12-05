import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/hooks';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      {/* A barbell doing reps */}
      <motion.svg
        viewBox="0 0 240 120"
        className="w-64 sm:w-80"
        aria-hidden="true"
        animate={{ y: [0, 26, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="20" y="57" width="200" height="6" rx="3" fill="#9a9a9a" />
        <rect x="28" y="22" width="18" height="76" rx="5" fill="#1C1C1C" stroke="#FF6B1A" strokeWidth="2" />
        <rect x="194" y="22" width="18" height="76" rx="5" fill="#1C1C1C" stroke="#FF6B1A" strokeWidth="2" />
        <rect x="50" y="34" width="12" height="52" rx="4" fill="#1C1C1C" stroke="#FF9A5E" strokeWidth="2" />
        <rect x="178" y="34" width="12" height="52" rx="4" fill="#1C1C1C" stroke="#FF9A5E" strokeWidth="2" />
      </motion.svg>
      <motion.p className="mt-6 font-display text-8xl font-bold text-gradient" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
        404
      </motion.p>
      <h1 className="mt-2 font-display text-3xl font-bold">This page went to failure.</h1>
      <p className="mt-3 max-w-md text-muted">We could not find what you were looking for. Rest a moment, then try another set.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          Back to home
        </Link>
        <Link to="/shop" className="btn-ghost">
          Visit the shop
        </Link>
      </div>
    </div>
  );
}
