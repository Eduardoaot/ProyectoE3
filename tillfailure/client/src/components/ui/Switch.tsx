import { motion } from 'framer-motion';

type Props = { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string; disabled?: boolean; id: string };

export function Switch({ checked, onChange, label, description, disabled, id }: Props) {
  return (
    <div className="flex items-start justify-between gap-5">
      <div>
        <label htmlFor={id} className="cursor-pointer font-medium text-ink">
          {label}
        </label>
        {description && (
          <p id={`${id}-desc`} className="mt-1 text-sm text-muted">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 ${
          checked ? 'border-orange bg-orange' : 'border-line bg-surface2'
        }`}
      >
        <span className="sr-only">{checked ? 'On' : 'Off'}</span>
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className={`block h-5 w-5 rounded-full shadow ${checked ? 'ml-6 bg-bg' : 'ml-1 bg-muted'}`}
        />
      </button>
    </div>
  );
}
