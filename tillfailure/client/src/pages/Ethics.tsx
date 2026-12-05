import { motion } from 'framer-motion';
import {
  AlertOctagon,
  BadgeCheck,
  Bot,
  ClipboardList,
  Database,
  Eye,
  FileText,
  Flag,
  Lock,
  Scale,
  ShieldAlert,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/ui/Avatar';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ethics } from '../content/site';
import { useDocumentTitle } from '../lib/hooks';
import { useUi } from '../store/ui';

const principleIcons = [Scale, Eye, Lock, UserCheck];
const toolkitIcons = [FileText, BadgeCheck, Database, Tag, Bot, AlertOctagon];

export default function Ethics() {
  useDocumentTitle('Ethics');
  const openReport = useUi((s) => s.openReport);

  return (
    <>
      {/* Vision */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]" aria-hidden="true" />
        <div className="container-x pb-16 pt-14 sm:pt-20">
          <p className="eyebrow mb-5">Ethics</p>
          <h1 className="max-w-5xl font-display text-3xl font-bold leading-[1.15] sm:text-4xl lg:text-5xl">
            {ethics.vision.split(' ').map((w, i) => (
              <motion.span
                key={i}
                className={`mr-[0.25em] inline-block ${/safety|privacy|dignity/.test(w) ? 'text-gradient' : ''}`}
                initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: i * 0.025, duration: 0.5 }}
              >
                {w}
              </motion.span>
            ))}
          </h1>
        </div>
      </section>

      {/* What we are NOT */}
      <section className="container-x" aria-labelledby="not-title">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border-2 border-danger/50 bg-danger/[0.06] p-8 sm:p-10">
            <ShieldAlert className="absolute -right-6 -top-6 h-40 w-40 text-danger/10" aria-hidden="true" />
            <h2 id="not-title" className="font-display text-3xl font-bold text-[#FF8A8A]">
              {ethics.notTitle}
            </h2>
            <p className="relative mt-4 max-w-3xl text-lg text-ink/90">{ethics.notText}</p>
          </div>
        </Reveal>
      </section>

      {/* Principles */}
      <section className="container-x py-24" aria-labelledby="principles-title">
        <SectionHeading eyebrow="Four principles" title={<span id="principles-title">Commitments with proof.</span>} />
        <Stagger className="grid gap-5 md:grid-cols-2">
          {ethics.principles.map((p, i) => {
            const Icon = principleIcons[i];
            return (
              <StaggerItem key={p.title} className="card group relative overflow-hidden p-7">
                <span className="absolute right-6 top-5 font-display text-6xl font-bold text-white/[0.04]" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange/15 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Icon className="h-6 w-6 text-orange" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold">{p.title}</h3>
                <p className="mt-3 text-ink/85">{p.commitment}</p>
                <div className="mt-5 rounded-xl border border-success/30 bg-success/[0.07] p-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-success">Proof</p>
                  <p className="mt-1 text-sm text-ink/85">{p.proof}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Committee */}
      <section className="border-y border-line bg-surface/40 py-24" aria-labelledby="committee-title">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <p className="eyebrow mb-3">Governance</p>
            <h2 id="committee-title" className="h-section">
              Responsible AI Committee
            </h2>
            <p className="lead mt-4">{ethics.committee.power}</p>
            <p className="mt-3 text-muted">{ethics.committee.cadence}</p>
          </Reveal>
          <Stagger as="ul" className="space-y-3">
            {ethics.committee.members.map((m, i) => (
              <StaggerItem as="li" key={m} className="card flex items-center gap-4 p-4">
                {i < 3 ? (
                  <Avatar initials={['EO', 'XG', 'JS'][i]} />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-orange/60">
                    <Users className="h-5 w-5 text-orange" aria-hidden="true" />
                  </span>
                )}
                <span className="font-medium">{m}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Model card */}
      <section className="container-x py-24" aria-labelledby="model-card-title">
        <SectionHeading eyebrow="Transparency" title={<span id="model-card-title">{ethics.modelCard.title}</span>} />
        <Reveal>
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-surface2 px-6 py-4">
              <span className="flex items-center gap-2 font-display font-semibold">
                <ClipboardList className="h-5 w-5 text-orange" aria-hidden="true" /> Model card
              </span>
              <span className="chip border-orange/50 text-orange-light">v0.9 pilot</span>
            </div>
            <dl className="divide-y divide-line">
              {ethics.modelCard.rows.map((r) => (
                <div key={r.k} className="grid gap-1 px-6 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="text-sm font-semibold uppercase tracking-wider text-muted">{r.k}</dt>
                  <dd className="text-ink/90">{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </section>

      {/* AI disclosure */}
      <section className="container-x" aria-labelledby="disclosure-title">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-orange/40 bg-gradient-to-br from-orange/15 via-surface to-surface p-8 sm:p-10">
            <Bot className="h-10 w-10 text-orange" aria-hidden="true" />
            <h2 id="disclosure-title" className="mt-4 font-display text-3xl font-bold">
              AI disclosure
            </h2>
            <p className="mt-4 max-w-3xl text-lg text-ink/90">{ethics.disclosure}</p>
            <Link to="/legal/ai-disclosure" className="btn-ghost mt-6">
              Read the full AI Disclosure
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Toolkit */}
      <section className="container-x py-24" aria-labelledby="toolkit-title">
        <SectionHeading eyebrow="Our disclosure toolkit" title={<span id="toolkit-title">Six ways we show our work.</span>} />
        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {ethics.toolkit.map((t, i) => {
            const Icon = toolkitIcons[i];
            return (
              <StaggerItem key={t} className="card flex flex-col items-start gap-4 p-6 transition-colors hover:border-orange/50">
                <Icon className="h-7 w-7 text-orange" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold">{t}</h3>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Code of conduct */}
      <section className="container-x pb-10" aria-labelledby="conduct-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="Code of conduct" title={<span id="conduct-title">Highlights.</span>} />
          <Stagger as="ul" className="space-y-3">
            {ethics.conduct.map((c) => (
              <StaggerItem as="li" key={c.title} className="card flex gap-4 p-5">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange" aria-hidden="true" />
                <p>
                  <span className="font-semibold">{c.title}</span>
                  {c.text && <span className="text-muted"> {c.text}</span>}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal className="mt-20">
          <div className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold">See something wrong?</h2>
              <p className="mt-1 text-muted">Report a problem. A real person answers within 72 hours, with zero retaliation.</p>
            </div>
            <button type="button" className="btn-primary" onClick={openReport}>
              <Flag className="h-4 w-4" aria-hidden="true" /> Report a problem
            </button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
