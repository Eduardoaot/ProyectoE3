import { AnimatePresence, motion } from 'framer-motion';
import { Download, GraduationCap, LogOut, Package, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';
import { Reveal } from '../components/ui/Reveal';
import { ErrorNote, Spinner } from '../components/ui/Spinner';
import { Switch } from '../components/ui/Switch';
import { api, errorMessage } from '../lib/api';
import { formatDate, mxn } from '../lib/format';
import { useApi, useDocumentTitle } from '../lib/hooks';
import type { Consents, Enrollment, Order } from '../lib/types';
import { useAuth } from '../store/auth';
import { useUi } from '../store/ui';
import { DELIVERY_LABEL } from './OrderConfirmation';

type ConsentKey = 'suitData' | 'healthData' | 'shareTrainer' | 'modelImprovement';

const CONSENTS: { key: ConsentKey; label: string; description: string }[] = [
  { key: 'suitData', label: 'Suit data', description: 'Motion, posture, repetitions and muscle activity from the suit, used to generate your reports.' },
  {
    key: 'healthData',
    label: 'Smartwatch health data',
    description: 'Heart rate, sleep, steps and recovery. Health data is sensitive personal data and is processed only with your express consent.',
  },
  { key: 'shareTrainer', label: 'Share reports with my trainer', description: 'Your trainer can see your reports in Trainer mode.' },
  { key: 'modelImprovement', label: 'Use anonymized data to improve models', description: 'Optional. You can refuse it at any time.' },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

function Section({ id, icon: Icon, title, children }: { id: string; icon: typeof UserIcon; title: string; children: ReactNode }) {
  return (
    <Reveal>
      <section id={id} aria-labelledby={`${id}-title`} className="card scroll-mt-24 p-6 sm:p-8">
        <h2 id={`${id}-title`} className="mb-6 flex items-center gap-3 font-display text-2xl font-bold">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange/15">
            <Icon className="h-5 w-5 text-orange" aria-hidden="true" />
          </span>
          {title}
        </h2>
        {children}
      </section>
    </Reveal>
  );
}

function ConsentCenter() {
  const { data, error, loading, setData, reload } = useApi<{ consents: Consents }>('/consents');
  const [saving, setSaving] = useState<ConsentKey | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const toast = useUi((s) => s.showToast);

  const toggle = async (key: ConsentKey, value: boolean) => {
    if (!data) return;
    const prev = data.consents;
    setData({ consents: { ...prev, [key]: value } });
    setSaving(key);
    setSaveError(null);
    try {
      const res = await api<{ consents: Consents }>('/consents', 'PUT', { [key]: value });
      setData(res);
      toast('Consent saved.');
    } catch (e) {
      setData({ consents: prev });
      setSaveError(errorMessage(e));
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <Spinner />;
  if (error || !data) return <ErrorNote message={error ?? 'Could not load your consents.'} onRetry={reload} />;

  return (
    <div>
      <p className="mb-6 text-sm text-muted">Separate consent for each use. Every toggle starts OFF and you can change it at any time.</p>
      <div className="divide-y divide-line">
        {CONSENTS.map((c) => (
          <div key={c.key} className="py-5 first:pt-0">
            <Switch
              id={`consent-${c.key}`}
              checked={data.consents[c.key]}
              disabled={saving !== null}
              onChange={(v) => toggle(c.key, v)}
              label={c.label}
              description={c.description}
            />
          </div>
        ))}
      </div>
      {saveError && (
        <p role="alert" className="field-error mt-3">
          {saveError}
        </p>
      )}
      <p className="mt-4 text-xs text-muted" aria-live="polite">
        Last updated: {formatDate(data.consents.updatedAt, true)}
      </p>
    </div>
  );
}

export default function Account() {
  useDocumentTitle('My account');
  const user = useAuth((s) => s.user)!;
  const logout = useAuth((s) => s.logout);
  const clearAuth = useAuth((s) => s.clear);
  const navigate = useNavigate();
  const toast = useUi((s) => s.showToast);
  const orders = useApi<{ orders: Order[] }>('/orders/mine');
  const enrollments = useApi<{ enrollments: Enrollment[] }>('/academy/mine');
  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const exportData = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/account/export', { credentials: 'include' });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Export failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tillfailure-my-data.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast('Your data was downloaded.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setExporting(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api('/account', 'DELETE', { confirm: confirmText });
      clearAuth();
      setDeleteOpen(false);
      navigate('/', { replace: true });
      toast('Your account and all related data were deleted.');
    } catch (e) {
      setDeleteError(errorMessage(e));
      setDeleting(false);
    }
  };

  const onLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="container-x pb-10 pt-12 sm:pt-16">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <Avatar initials={initials(user.name) || 'TF'} size="lg" />
          <div>
            <p className="eyebrow">My account</p>
            <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Hi, {user.name.split(' ')[0]}.</h1>
          </div>
        </div>
        <button type="button" onClick={onLogout} className="btn-ghost">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
        </button>
      </motion.div>

      <nav aria-label="Account sections" className="mt-8 flex flex-wrap gap-2 text-sm">
        {[
          ['profile', 'Profile'],
          ['orders', 'Orders'],
          ['academy', 'Academy'],
          ['consents', 'Consent Center'],
          ['data', 'My data'],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-line px-4 py-2 text-muted hover:border-orange hover:text-ink">
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Section id="profile" icon={UserIcon} title="Profile">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="mt-0.5 font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="mt-0.5 break-all font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Birth date</dt>
              <dd className="mt-0.5 font-medium">{user.birthDate}</dd>
            </div>
            <div>
              <dt className="text-muted">Member since</dt>
              <dd className="mt-0.5 font-medium">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </Section>

        <Section id="consents" icon={ShieldCheck} title="Consent Center">
          <ConsentCenter />
        </Section>

        <div className="lg:col-span-2">
          <Section id="orders" icon={Package} title="Orders">
            {orders.loading && <Spinner />}
            {orders.error && <ErrorNote message={orders.error} onRetry={orders.reload} />}
            {orders.data && orders.data.orders.length === 0 && (
              <p className="text-sm text-muted">
                No orders yet.{' '}
                <Link to="/shop" className="font-semibold text-orange-light hover:underline">
                  Visit the shop
                </Link>
              </p>
            )}
            {orders.data && orders.data.orders.length > 0 && (
              <ul className="divide-y divide-line">
                {orders.data.orders.map((o) => (
                  <li key={o.orderNumber} className="flex flex-col gap-2 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Link to={`/order/${o.orderNumber}`} className="font-display font-bold text-orange-light hover:underline">
                        {o.orderNumber}
                      </Link>
                      <p className="text-sm text-muted">
                        {formatDate(o.createdAt, true)} · {o.items.reduce((n, i) => n + i.quantity, 0)} item(s) · {DELIVERY_LABEL[o.delivery]}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="chip border-orange/50 text-orange-light">{o.status}</span>
                      <span className="font-display font-bold tabular-nums">{mxn(o.totalMxn)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <Section id="academy" icon={GraduationCap} title="Academy enrollments">
          {enrollments.loading && <Spinner />}
          {enrollments.error && <ErrorNote message={enrollments.error} onRetry={enrollments.reload} />}
          {enrollments.data && enrollments.data.enrollments.length === 0 && (
            <p className="text-sm text-muted">
              No enrollments yet.{' '}
              <Link to="/academy" className="font-semibold text-orange-light hover:underline">
                Browse Coach Academy
              </Link>
            </p>
          )}
          {enrollments.data && enrollments.data.enrollments.length > 0 && (
            <ul className="space-y-3">
              {enrollments.data.enrollments.map((e) => (
                <li key={e.slug} className="rounded-xl border border-line bg-surface2 p-4">
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-sm text-muted">
                    {e.duration} · enrolled {formatDate(e.enrolledAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section id="data" icon={Download} title="My data (ARCO rights)">
          <p className="text-sm text-muted">Access, Rectification, Cancellation and Opposition. Download everything we hold about you, or delete your account and every related record.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={exportData} disabled={exporting}>
              <Download className="h-4 w-4" aria-hidden="true" /> {exporting ? 'Preparing...' : 'Export my data'}
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                setConfirmText('');
                setDeleteError(null);
                setDeleteOpen(true);
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete my account
            </button>
          </div>
        </Section>
      </div>

      <Modal open={deleteOpen} onClose={() => !deleting && setDeleteOpen(false)} title="Delete your account?">
        <p className="text-sm text-ink/85">
          This deletes your profile, consents, orders, Academy enrollments and problem reports. It cannot be undone. Consider exporting your data first.
        </p>
        <label htmlFor="delete-confirm" className="label mt-6">
          Type <strong className="text-danger">DELETE</strong> to confirm
        </label>
        <input id="delete-confirm" className="input" autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
        <AnimatePresence>
          {deleteError && (
            <motion.p role="alert" className="field-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {deleteError}
            </motion.p>
          )}
        </AnimatePresence>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={() => setDeleteOpen(false)} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn-danger" onClick={deleteAccount} disabled={confirmText !== 'DELETE' || deleting}>
            {deleting ? 'Deleting...' : 'Delete everything'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
