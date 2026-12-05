import { Fragment } from 'react';

export function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <Fragment key={t}>
          <span className="whitespace-nowrap font-display text-2xl font-semibold text-ink sm:text-4xl">{t}</span>
          <span className="h-0.5 w-8 shrink-0 rounded-full bg-orange/70" aria-hidden="true" />
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className={`relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] ${className}`}>
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
