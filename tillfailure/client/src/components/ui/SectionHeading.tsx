import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

export function SectionHeading({
  eyebrow,
  title,
  lead,
  center = false,
  as: Tag = 'h2',
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  center?: boolean;
  as?: 'h1' | 'h2';
}) {
  return (
    <Reveal className={`mb-10 max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <Tag className={Tag === 'h1' ? 'font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl' : 'h-section'}>{title}</Tag>
      {lead && <p className="lead mt-4">{lead}</p>}
    </Reveal>
  );
}
