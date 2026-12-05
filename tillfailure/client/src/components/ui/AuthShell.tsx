import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { brand } from '../../content/site';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute -top-32 left-1/2 -z-10 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-orange/10 blur-[120px]" aria-hidden="true" />
      <div className="container-x flex min-h-[80vh] items-center justify-center py-14">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="card w-full max-w-md p-7 shadow-2xl sm:p-9"
        >
          <p className="eyebrow">{brand.tagline}</p>
          <h1 className="mt-3 font-display text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

export function PasswordStrength({ value }: { value: string }) {
  const checks = [value.length >= 8, /\d/.test(value), /[A-Za-z]/.test(value) && /[^A-Za-z0-9]/.test(value)];
  const score = checks.filter(Boolean).length;
  return (
    <div className="mt-2 flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1 flex-1 rounded-full"
          animate={{ backgroundColor: i < score ? (score === 3 ? '#3DDC84' : '#FF6B1A') : '#2A2A2A' }}
        />
      ))}
    </div>
  );
}
