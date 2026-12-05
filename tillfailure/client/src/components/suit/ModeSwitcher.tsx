import { motion } from 'framer-motion';
import type { SuitMode } from './telemetry';

const MODES: { id: SuitMode; label: string }[] = [
  { id: 'good', label: 'Good rep' },
  { id: 'risky', label: 'Risky rep' },
  { id: 'xray', label: 'X-ray' },
];

export function ModeSwitcher({ mode, onChange, layoutId = 'mode-pill' }: { mode: SuitMode; onChange: (m: SuitMode) => void; layoutId?: string }) {
  return (
    <div role="group" aria-label="Suit view mode" className="inline-flex rounded-full border border-line bg-black/60 p-1 backdrop-blur">
      {MODES.map((m) => {
        const active = m.id === mode;
        return (
          <button
            key={m.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(m.id)}
            className={`relative rounded-full px-4 py-2 font-display text-xs font-semibold transition-colors sm:text-sm ${
              active ? 'text-bg' : 'text-muted hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className={`absolute inset-0 rounded-full ${m.id === 'risky' ? 'bg-danger' : 'bg-orange'}`}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
