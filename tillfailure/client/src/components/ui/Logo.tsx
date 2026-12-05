import { Link } from 'react-router-dom';

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-tight text-ink ${className}`}>
      Tillf<span className="text-orange">AI</span>lure
    </span>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2 ${className}`} aria-label="TillfAIlure home">
      <span
        aria-hidden="true"
        className="block h-3 w-3 rotate-45 bg-orange shadow-[0_0_14px_rgba(255,107,26,0.8)] transition-transform duration-500 group-hover:rotate-[225deg]"
      />
      <Wordmark className="text-xl" />
    </Link>
  );
}
