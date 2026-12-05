import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { CheckCircle2, Flag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { api, errorMessage } from '../../lib/api';
import { reportCategories, reportThanks } from '../../content/site';
import { useUi } from '../../store/ui';
import { useAuth } from '../../store/auth';

const schema = z.object({
  category: z.enum(['wrong_advice', 'sensor', 'privacy', 'order', 'other']),
  description: z.string().trim().min(10, 'Please describe the problem in at least 10 characters.').max(2000, 'Please keep it under 2,000 characters.'),
  email: z.union([z.literal(''), z.string().trim().email('Please enter a valid email or leave it empty.')]),
});
type Form = z.infer<typeof schema>;

export function ReportProblemButton() {
  const open = useUi((s) => s.openReport);
  return (
    <motion.button
      type="button"
      onClick={open}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 260, damping: 18 }}
      className="group fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2 rounded-full border border-orange/50 bg-bg/90 px-4 py-3 text-sm font-semibold text-ink shadow-[0_10px_40px_-10px_rgba(255,107,26,0.6)] backdrop-blur hover:border-orange hover:bg-orange hover:text-bg"
    >
      <Flag className="h-4 w-4 text-orange group-hover:text-bg" aria-hidden="true" />
      <span className="hidden sm:inline">Report a problem</span>
      <span className="sr-only sm:hidden">Report a problem</span>
    </motion.button>
  );
}

export function ReportProblemModal() {
  const isOpen = useUi((s) => s.reportOpen);
  const close = useUi((s) => s.closeReport);
  const user = useAuth((s) => s.user);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { category: 'wrong_advice', description: '', email: '' } });

  useEffect(() => {
    if (isOpen) {
      setSent(false);
      setServerError(null);
      reset({ category: 'wrong_advice', description: '', email: user?.email ?? '' });
    }
  }, [isOpen, reset, user]);

  const onSubmit = async (data: Form) => {
    setServerError(null);
    try {
      await api('/reports', 'POST', data);
      setSent(true);
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <Modal open={isOpen} onClose={close} title={sent ? 'Report sent' : 'Report a problem'}>
      {sent ? (
        <div className="flex flex-col items-center py-6 text-center">
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 15 }}>
            <CheckCircle2 className="h-16 w-16 text-success" aria-hidden="true" />
          </motion.div>
          <p className="mt-5 text-lg font-medium" role="status">
            {reportThanks}
          </p>
          <button type="button" className="btn-primary mt-6" onClick={close}>
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <p className="text-sm text-muted">Wrong advice, a sensor issue, a privacy worry or anything else. A real person reads every report.</p>
          <div>
            <label htmlFor="rp-category" className="label">
              Category
            </label>
            <select id="rp-category" className="input" {...register('category')}>
              {reportCategories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rp-description" className="label">
              What happened?
            </label>
            <textarea
              id="rp-description"
              rows={5}
              className="input resize-y"
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? 'rp-description-err' : undefined}
              {...register('description')}
            />
            {errors.description && (
              <p id="rp-description-err" className="field-error">
                {errors.description.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="rp-email" className="label">
              Email <span className="font-normal text-muted">(optional, if you want an answer)</span>
            </label>
            <input
              id="rp-email"
              type="email"
              autoComplete="email"
              className="input"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'rp-email-err' : undefined}
              {...register('email')}
            />
            {errors.email && (
              <p id="rp-email-err" className="field-error">
                {errors.email.message}
              </p>
            )}
          </div>
          {serverError && (
            <p role="alert" className="field-error text-sm">
              {serverError}
            </p>
          )}
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send report'}
          </button>
        </form>
      )}
    </Modal>
  );
}
