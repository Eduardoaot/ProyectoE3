import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { AuthShell } from '../components/ui/AuthShell';
import { errorMessage } from '../lib/api';
import { useDocumentTitle } from '../lib/hooks';
import { useAuth } from '../store/auth';
import { testAccounts } from '../content/testUsers';
import { UserRound } from 'lucide-react';

const schema = z.object({
  email: z.string().trim().min(1, 'Please enter your email.').email('Please enter a valid email.'),
  password: z.string().min(1, 'Please enter your password.'),
});
type Form = z.infer<typeof schema>;

export default function Login() {
  useDocumentTitle('Log in');
  const login = useAuth((s) => s.login);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/account';
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  if (user && !isSubmitting) return <Navigate to={from} replace />;

  const onSubmit = async (data: Form) => {
    setServerError(null);
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to check out, enroll in Coach Academy and manage your data.">
      <div className="mb-6 rounded-xl border border-orange/40 bg-orange/[0.06] p-4">
        <p className="text-sm font-semibold text-ink">Test accounts</p>
        <p className="mt-0.5 text-xs text-muted">Click one to fill the form, then log in.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {testAccounts.map((a) => (
            <button
              key={a.email}
              type="button"
              onClick={() => {
                setServerError(null);
                setValue('email', a.email, { shouldValidate: true });
                setValue('password', a.password, { shouldValidate: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface2 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-orange hover:text-orange-light"
            >
              <UserRound className="h-3.5 w-3.5" aria-hidden="true" /> {a.label}
            </button>
          ))}
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label htmlFor="login-email" className="label">
            Email
          </label>
          <input id="login-email" type="email" autoComplete="email" className="input" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'login-email-err' : undefined} {...register('email')} />
          {errors.email && <p id="login-email-err" className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="login-password" className="label">
            Password
          </label>
          <input id="login-password" type="password" autoComplete="current-password" className="input" aria-invalid={!!errors.password} aria-describedby={errors.password ? 'login-password-err' : undefined} {...register('password')} />
          {errors.password && <p id="login-password-err" className="field-error">{errors.password.message}</p>}
        </div>
        {serverError && (
          <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-[#FF8A8A]">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New here?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-orange-light hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
