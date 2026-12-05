import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, Clock, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Counter } from '../components/ui/Counter';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ErrorNote, PageLoader } from '../components/ui/Spinner';
import { photos } from '../content/photos';
import { academy } from '../content/site';
import { api, errorMessage } from '../lib/api';
import { useApi, useDocumentTitle } from '../lib/hooks';
import type { Enrollment, Program } from '../lib/types';
import { useAuth } from '../store/auth';
import { useUi } from '../store/ui';

function Burst() {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-orange"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 70, y: Math.sin(a) * 40, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        );
      })}
    </span>
  );
}

function ProgramCard({
  program,
  enrolled,
  justEnrolled,
  busy,
  featured = false,
  onEnroll,
}: {
  program: Program;
  enrolled: boolean;
  justEnrolled: boolean;
  busy: boolean;
  featured?: boolean;
  onEnroll: () => void;
}) {
  const d = academy.programDetails[program.slug];
  const photo = photos[program.slug];
  return (
    <article
      className={`card group flex h-full flex-col overflow-hidden transition-colors ${enrolled ? "border-success/50" : "hover:border-orange/50"}`}
    >
      <div className={`relative overflow-hidden ${featured ? "min-h-[260px] flex-1" : "aspect-[16/9]"}`}>
        {photo && (
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            style={{ objectPosition: photo.position ?? "center" }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/10 to-black/30" aria-hidden="true" />
        <span className="chip absolute right-4 top-4 border-orange bg-orange text-bg">{program.priceLabel}</span>
      </div>
      <div className={`flex flex-col ${featured ? "p-7 sm:p-8" : "flex-1 p-6"}`}>
        <h3 className={`font-display font-bold ${featured ? "text-3xl" : "text-xl"}`}>{program.title}</h3>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
          <li className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-orange-light" aria-hidden="true" />
            {d?.audience ?? program.audience}
          </li>
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-light" aria-hidden="true" />
            {d?.format ?? program.duration}
          </li>
        </ul>
        {(d?.text || !d) && <p className={`mt-4 leading-relaxed text-ink/85 ${featured ? "text-base" : "text-sm"}`}>{d?.text || program.description}</p>}
        {d?.price && d.price.length > program.priceLabel.length + 2 && <p className="mt-3 text-sm font-medium text-orange-light">{d.price}</p>}
        <div className="flex-1" />
        <div className="relative mt-6">
          {justEnrolled && <Burst />}
          <AnimatePresence mode="wait" initial={false}>
            {enrolled ? (
              <motion.p
                key="done"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-success/50 bg-success/10 py-3 font-display text-sm font-semibold text-success"
              >
                <Check className="h-4 w-4" aria-hidden="true" /> Enrolled
              </motion.p>
            ) : (
              <motion.button key="enroll" type="button" onClick={onEnroll} disabled={busy} className="btn-primary w-full" exit={{ scale: 0.9, opacity: 0 }}>
                {busy ? "Enrolling..." : "Enroll"}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}

export default function Academy() {
  useDocumentTitle('Coach Academy');
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useUi((s) => s.showToast);
  const { data, error, loading, reload } = useApi<{ programs: Program[] }>('/academy/programs');
  const mine = useApi<{ enrollments: Enrollment[] }>(user ? '/academy/mine' : null);
  const [enrolled, setEnrolled] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [just, setJust] = useState<string | null>(null);

  useEffect(() => {
    setEnrolled(new Set((user ? mine.data?.enrollments ?? [] : []).map((e) => e.slug)));
  }, [mine.data, user]);

  const enroll = async (slug: string) => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setBusy(slug);
    try {
      await api('/academy/enroll', 'POST', { slug });
      setEnrolled((s) => new Set(s).add(slug));
      setJust(slug);
      toast('You are enrolled. See it in your account.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute -top-40 left-1/2 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-orange/10 blur-[120px]" aria-hidden="true" />
        <div className="container-x pb-10 pt-12 sm:pt-16">
          <SectionHeading as="h1" eyebrow="Coach Academy" title="Technology grows when people grow with it." lead={academy.intro} />
        </div>
      </section>

      <section className="container-x" aria-labelledby="goals-title">
        <h2 id="goals-title" className="mb-6 font-display text-2xl font-bold">
          Impact goals in 3 years
        </h2>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {academy.goals.map((g) => (
            <StaggerItem key={g.label} className="card p-6">
              <Counter value={g.value} className="font-display text-5xl font-bold text-orange" />
              <p className="mt-3 text-sm text-muted">{g.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-4 flex flex-wrap gap-3 text-sm">
          <span className="chip border-line text-ink/85">
            <BookOpen className="h-3.5 w-3.5 text-orange" aria-hidden="true" /> {academy.clinics}
          </span>
          <span className="chip border-line text-ink/85">{academy.materials}</span>
          <span className="chip border-line text-muted">Course project estimates</span>
        </Reveal>
      </section>

      <section className="container-x py-24" aria-labelledby="programs-title">
        <SectionHeading
          center
          eyebrow="Programs"
          title={<span id="programs-title">Five programs, one goal: safe, skilled people.</span>}
          lead={user ? undefined : 'Log in to enroll. Enrollments appear in your account.'}
        />
        {loading && <PageLoader />}
        {error && <ErrorNote message={error} onRetry={reload} />}
        {data && (
          <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
            {data.programs.map((p, i) => (
              <StaggerItem key={p.slug} className={i === 0 ? "md:col-span-2 lg:col-span-1 lg:row-span-2" : ""}>
                <ProgramCard
                  program={p}
                  enrolled={enrolled.has(p.slug)}
                  justEnrolled={just === p.slug}
                  busy={busy === p.slug}
                  featured={i === 0}
                  onEnroll={() => enroll(p.slug)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>
    </>
  );
}
