import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { hudCaption } from '../../content/site';
import { useTelemetry } from './telemetry';

function Bar({ label, value, risk }: { label: string; value: number; risk?: boolean }) {
  const v = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-medium text-muted">
        <span>{label}</span>
        <span className="tabular-nums text-ink/80">{v}%</span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-white/10"
        role="meter"
        aria-label={`${label} muscle activation`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-150 ease-out ${risk ? 'bg-danger' : 'bg-gradient-to-r from-orange to-orange-light'}`}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
}

const confColor = { High: 'bg-success/15 text-success border-success/40', Medium: 'bg-orange/15 text-orange-light border-orange/40', Low: 'bg-danger/15 text-[#FF8A8A] border-danger/40' };

export function Hud({ compact = false, showCaption = true }: { compact?: boolean; showCaption?: boolean }) {
  const t = useTelemetry();
  const risky = t.alertTone === 'risk';
  return (
    <div className={compact ? 'w-60' : 'w-full sm:w-72'}>
      <div className="rounded-2xl border border-line bg-black/70 p-4 shadow-2xl backdrop-blur-md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">Reps</p>
            <div className="relative h-10 overflow-hidden font-display text-4xl font-bold tabular-nums">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={t.reps}
                  className="block"
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -30, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                >
                  {t.reps}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">Technique score</p>
            <p className={`font-display text-4xl font-bold tabular-nums ${t.score < 70 ? 'text-danger' : 'text-ink'}`}>
              {t.score}
              <span className="text-base text-muted">/100</span>
            </p>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted">
          Confidence:
          <span className={`chip py-0.5 ${confColor[t.confidence]}`}>{t.confidence}</span>
        </div>
        {!compact && (
          <div className="mt-4 space-y-2.5">
            <Bar label="Quads" value={t.quads} />
            <Bar label="Glutes" value={t.glutes} />
            <Bar label="Lower back" value={t.lowerBack} risk={risky && t.lowerBack > 55} />
          </div>
        )}
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
            risky ? 'border-danger/50 bg-danger/10 text-[#FF8A8A]' : 'border-success/30 bg-success/10 text-success'
          }`}
        >
          {risky ? <AlertTriangle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" /> : <CheckCircle2 className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>
            <span className="sr-only">Last alert: </span>
            {t.alert}
          </span>
        </div>
      </div>
      {showCaption && <p className="mt-2 text-[11px] leading-snug text-muted">{hudCaption}</p>}
    </div>
  );
}
