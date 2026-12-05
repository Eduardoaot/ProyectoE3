import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { brand } from '../../content/site';

const COLS = [
  {
    title: 'Product',
    links: [
      { to: '/suit', label: 'Smart Suit' },
      { to: '/how-it-works', label: 'How it works' },
      { to: '/shop', label: 'Shop' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/academy', label: 'Coach Academy' },
      { to: '/ethics', label: 'Ethics' },
      { to: '/investors', label: 'Investors' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/legal/terms', label: 'Terms and Conditions' },
      { to: '/legal/privacy', label: 'Privacy Notice' },
      { to: '/legal/ai-disclosure', label: 'AI Disclosure' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-surface/40">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 font-display text-lg font-semibold">{brand.tagline}</p>
          <p className="mt-1 text-sm text-muted">{brand.secondLine}</p>
          <div className="mt-5 space-y-1 text-sm text-muted">
            <p>{brand.company}</p>
            <p>
              <a className="hover:text-orange-light" href={`mailto:${brand.contactEmail}`}>
                {brand.contactEmail}
              </a>
            </p>
            <p>
              <a className="hover:text-orange-light" href={`mailto:${brand.privacyEmail}`}>
                {brand.privacyEmail}
              </a>
            </p>
          </div>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-widest text-muted">{c.title}</h2>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-ink/85 hover:text-orange-light">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="container-x py-6 text-xs leading-relaxed text-muted">{brand.footerNote}</p>
      </div>
    </footer>
  );
}
