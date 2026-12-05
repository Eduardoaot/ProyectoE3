import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { AuthShell, PasswordStrength } from '../components/ui/AuthShell';
import { errorMessage } from '../lib/api';
import { useDocumentTitle } from '../lib/hooks';
import { useAuth } from '../store/auth';
import { randomTestUser } from '../content/testUsers';
import { Wand2 } from 'lucide-react';

function ageOn(birth: string) {
  const [y, m, d] = birth.split('-').map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1;
  return age;
}

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().min(1, 'Please enter your email.').email('Please enter a valid email.').max(160),
  password: z
    .string()
    .min(8, 'Password must have at least 8 characters.')
    .max(72, 'Password must have at most 72 characters.')
    .regex(/\d/, 'Password must include at least one number.'),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter your birth date.')
    .refine((v) => ageOn(v) >= 18, 'You must be 18 or older to create an account.')
    .refine((v) => ageOn(v) <= 120, 'Please enter a valid birth date.'),
  acceptTerms: z.boolean().refine((v) => v, 'Please accept the Terms and Conditions.'),
  acceptPrivacy: z.boolean().refine((v) => v, 'Please accept the Privacy Notice.'),
});
type Form = z.infer<typeof schema>;

export default function Register() {
  useDocumentTitle('Create account');
  const registerUser = useAuth((s) => s.register);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/account';
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', birthDate: '', acceptTerms: false, acceptPrivacy: false },
  });

  if (user && !isSubmitting) return <Navigate to={from} replace />;

  const onSubmit = async (data: Form) => {
    setServerError(null);
    try {
      await registerUser(data);
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  const describedBy = (k: keyof Form, hint?: string) => [errors[k] ? `reg-${k}-err` : '', hint ?? ''].filter(Boolean).join(' ') || undefined;
  const maxBirth = new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().slice(0, 10);

  return (
    <AuthShell title="Create your account" subtitle="You must be 18 or older. All data consents start OFF until you turn them on.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange/40 bg-orange/[0.06] p-4">
        <p className="text-sm text-muted">Need a quick test user?</p>
        <button
          type="button"
          onClick={() => {
            setServerError(null);
            reset(randomTestUser());
          }}
          className="inline-flex items-center gap-2 rounded-full border border-orange/50 bg-orange/10 px-4 py-2 text-sm font-semibold text-orange-light transition-colors hover:bg-orange/20"
        >
          <Wand2 className="h-4 w-4" aria-hidden="true" /> Autofill test data
        </button>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label htmlFor="reg-name" className="label">Full name</label>
          <input id="reg-name" autoComplete="name" className="input" aria-invalid={!!errors.name} aria-describedby={describedBy('name')} {...register('name')} />
          {errors.name && <p id="reg-name-err" className="field-error">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-email" className="label">Email</label>
          <input id="reg-email" type="email" autoComplete="email" className="input" aria-invalid={!!errors.email} aria-describedby={describedBy('email')} {...register('email')} />
          {errors.email && <p id="reg-email-err" className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-password" className="label">Password</label>
          <input id="reg-password" type="password" autoComplete="new-password" className="input" aria-invalid={!!errors.password} aria-describedby={describedBy('password', 'reg-password-hint')} {...register('password')} />
          <PasswordStrength value={watch('password')} />
          <p id="reg-password-hint" className="mt-1.5 text-xs text-muted">At least 8 characters, including a number.</p>
          {errors.password && <p id="reg-password-err" className="field-error">{errors.password.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-birth" className="label">Birth date</label>
          <input id="reg-birth" type="date" max={maxBirth} autoComplete="bday" className="input [color-scheme:dark]" aria-invalid={!!errors.birthDate} aria-describedby={describedBy('birthDate')} {...register('birthDate')} />
          {errors.birthDate && <p id="reg-birthDate-err" className="field-error">{errors.birthDate.message}</p>}
        </div>
        <div className="space-y-3 rounded-xl border border-line bg-surface2 p-4">
          <div>
            <div className="flex items-start gap-3">
              <input id="reg-terms" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#FF6B1A]" aria-invalid={!!errors.acceptTerms} aria-describedby={describedBy('acceptTerms')} {...register('acceptTerms')} />
              <label htmlFor="reg-terms" className="text-sm">
                I accept the{' '}
                <Link to="/legal/terms" target="_blank" className="font-semibold text-orange-light underline">Terms and Conditions</Link>.
              </label>
            </div>
            {errors.acceptTerms && <p id="reg-acceptTerms-err" className="field-error ml-7">{errors.acceptTerms.message}</p>}
          </div>
          <div>
            <div className="flex items-start gap-3">
              <input id="reg-privacy" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#FF6B1A]" aria-invalid={!!errors.acceptPrivacy} aria-describedby={describedBy('acceptPrivacy')} {...register('acceptPrivacy')} />
              <label htmlFor="reg-privacy" className="text-sm">
                I accept the{' '}
                <Link to="/legal/privacy" target="_blank" className="font-semibold text-orange-light underline">Privacy Notice</Link>.
              </label>
            </div>
            {errors.acceptPrivacy && <p id="reg-acceptPrivacy-err" className="field-error ml-7">{errors.acceptPrivacy.message}</p>}
          </div>
        </div>
        {serverError && (
          <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-[#FF8A8A]">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-orange-light hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
