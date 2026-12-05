import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';
import { useUi } from '../../store/ui';

export function Toast() {
  const toast = useUi((s) => s.toast);
  const hide = useUi((s) => s.hideToast);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(hide, 3200);
    return () => window.clearTimeout(t);
  }, [toast, hide]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-[90] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className={`pointer-events-auto flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium shadow-xl backdrop-blur ${
              toast.tone === 'ok' ? 'border-success/40 bg-[#0d1f15]/95 text-success' : 'border-danger/40 bg-[#2a0d0d]/95 text-[#FF8A8A]'
            }`}
          >
            {toast.tone === 'ok' ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <AlertTriangle className="h-4 w-4" aria-hidden="true" />}
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
