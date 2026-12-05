import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { useAuth } from '../../store/auth';
import { cartCount, useCart } from '../../store/cart';

const LINKS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/suit', label: 'Smart Suit' },
  { to: '/shop', label: 'Shop' },
  { to: '/academy', label: 'Academy' },
  { to: '/ethics', label: 'Ethics' },
  { to: '/investors', label: 'Investors' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = useAuth((s) => s.user);
  const count = useCart((s) => cartCount(s.items));
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-16 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-line bg-bg/85 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <a href="#main" className="sr-only-focusable absolute left-4 top-3 z-50 rounded-full bg-orange px-4 py-2 text-sm font-semibold text-bg">
        Skip to content
      </a>
      <nav className="container-x flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-surface2" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                    )}
                    <span className="relative">{l.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link to="/cart" className="relative rounded-full p-2.5 text-ink hover:bg-surface2" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold text-bg"
                  aria-hidden="true"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          {user ? (
            <Link to="/account" className="hidden items-center gap-2 rounded-full border border-line px-3 py-2 text-sm font-medium hover:border-orange sm:inline-flex">
              <User className="h-4 w-4 text-orange" aria-hidden="true" />
              {user.name.split(' ')[0]}
            </Link>
          ) : (
            <Link to="/login" className="hidden rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-orange sm:inline-flex">
              Log in
            </Link>
          )}
          <button
            type="button"
            className="rounded-full p-2.5 hover:bg-surface2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-line bg-bg/95 backdrop-blur-xl lg:hidden"
          >
            <ul className="container-x flex flex-col gap-1 py-4">
              {[...LINKS, user ? { to: '/account', label: 'My account' } : { to: '/login', label: 'Log in' }].map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                  <NavLink
                    to={l.to}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-3 font-display text-lg font-semibold ${isActive ? 'bg-surface2 text-orange' : 'text-ink'}`
                    }
                  >
                    {l.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
