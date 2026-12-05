import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BadgeDollarSign, ClipboardCheck, Shirt, Smartphone, TrendingDown, UserX } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LazySuitCanvas, PauseButton } from '../components/suit/LazySuitCanvas';
import { ModeSwitcher } from '../components/suit/ModeSwitcher';
import { Hud } from '../components/suit/Hud';
import type { SuitMode } from '../components/suit/telemetry';
import { CursorGlow } from '../components/ui/CursorGlow';
import { Magnetic } from '../components/ui/Magnetic';
import { Counter } from '../components/ui/Counter';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Marquee } from '../components/ui/Marquee';
import { Accordion } from '../components/ui/Accordion';
import { JourneyTag } from '../components/ui/JourneyTag';
import { ProductCard } from '../components/shop/ProductCard';
import { academy, brand, counters, ethicsMarquee, faq, hero, journey, problems, solutions } from '../content/site';
import { useApi, useDocumentTitle, useMediaQuery } from '../lib/hooks';
import type { Product } from '../lib/types';

const problemIcons = [UserX, TrendingDown, BadgeDollarSign];
const solutionIcons = [Shirt, Smartphone, ClipboardCheck];

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<SuitMode>('good');
  const [paused, setPaused] = useState(Boolean(reduce));
  const words = hero.headline.split(' ');
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  return (
    <section ref={ref} className="relative isolate -mt-16 overflow-hidden pt-16 lg:min-h-[100svh]" aria-labelledby="hero-title">
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" aria-hidden="true" />
      <div className="absolute -right-40 top-10 -z-10 h-[620px] w-[620px] rounded-full bg-orange/10 blur-[140px]" aria-hidden="true" />
      <CursorGlow target={ref} />

      {/* 3D stage: right side on desktop */}
      {isDesktop && (
      <div className="absolute inset-y-0 right-0 w-[60%] [mask-image:linear-gradient(to_right,transparent,#000_22%,#000_88%,transparent),linear-gradient(to_bottom,#000_80%,transparent)] [mask-composite:intersect]">
        <LazySuitCanvas mode={mode} autoRotate paused={paused} reducedMotion={Boolean(reduce)} className="h-full w-full" />
      </div>
      )}

      <div className="container-x relative z-10 flex flex-col justify-center pb-4 pt-12 lg:min-h-[calc(100svh-4rem)] lg:py-0">
        <div className="max-w-xl lg:max-w-[46%]">
          <motion.p className="eyebrow mb-5 flex items-center gap-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {hero.eyebrow}
          </motion.p>
          <h1 id="hero-title" className="font-display text-[2.6rem] font-bold leading-[1.02] sm:text-6xl xl:text-7xl">
            {words.map((w, i) => (
              <motion.span
                key={i}
                className={`mr-[0.25em] inline-block ${i >= words.length - 3 ? 'text-gradient' : ''}`}
                initial={{ opacity: 0, y: 40, rotateX: -40 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            ))}
          </h1>
          <motion.p className="lead mt-6 max-w-lg" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            {hero.sub}
          </motion.p>
          <motion.div className="mt-9 flex flex-wrap items-center gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}>
            <Magnetic>
              <Link to="/shop/smart-suit-kit" className="btn-primary px-7 py-4 text-base">
                {hero.primary}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Link to="/how-it-works" className="btn-ghost px-7 py-4 text-base">
                {hero.secondary}
              </Link>
            </Magnetic>
          </motion.div>
          <motion.div className="mt-8 border-l-2 border-orange pl-4 text-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <p className="font-display font-semibold text-ink">{brand.tagline}</p>
            <p className="mt-0.5 text-muted">{brand.secondLine}</p>
          </motion.div>
        </div>
      </div>

      {/* Mobile and tablet 3D stage below the text */}
      {!isDesktop && (
        <div className="relative h-[64vh] min-h-[420px]">
          <LazySuitCanvas mode={mode} autoRotate paused={paused} reducedMotion={Boolean(reduce)} className="h-full w-full" />
        </div>
      )}

      {/* Controls + HUD over the stage */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-20 flex flex-col items-end gap-3 sm:right-8 lg:bottom-20">
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <PauseButton paused={paused} onToggle={() => setPaused((p) => !p)} />
          <ModeSwitcher mode={mode} onChange={setMode} layoutId="hero-mode" />
        </div>
        <div className="pointer-events-auto hidden md:block">
          <Hud compact />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useDocumentTitle('');
  const { data } = useApi<{ products: Product[] }>('/products');
  const featured = (data?.products ?? []).filter((p) => ['smart-suit-kit', 'sensor-bands-lite', 'coach-plus-monthly'].includes(p.slug));

  return (
    <>
      <Hero />

      {/* Counters */}
      <section className="border-y border-line bg-surface/50" aria-labelledby="numbers-title">
        <div className="container-x py-14">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <h2 id="numbers-title" className="font-display text-lg font-semibold">
              {brand.promise}
            </h2>
            <span className="chip border-line text-muted">Published data, sources linked</span>
          </div>
          <Stagger className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {counters.map((c) => (
              <StaggerItem key={c.label} className="border-l-2 border-orange/60 pl-4 sm:pl-6">
                <Counter value={c.value} decimals={c.decimals} suffix={c.suffix} className="font-display text-4xl font-bold text-ink sm:text-5xl" />
                <p className="mt-2 text-sm text-muted">{c.label}</p>
                <a href={c.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-muted/80 underline-offset-2 hover:text-orange-light hover:underline">
                  Source: {c.source}
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Problem */}
      <section className="container-x py-24" aria-labelledby="problem-title">
        <SectionHeading eyebrow="The problem" title={<span id="problem-title">Training alone is hard. Training alone safely is harder.</span>} />
        <Stagger className="grid gap-5 md:grid-cols-3">
          {problems.map((p, i) => {
            const Icon = problemIcons[i];
            return (
              <StaggerItem key={p.title} className="card group relative overflow-hidden p-7">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-danger/10 blur-2xl transition-transform duration-500 group-hover:scale-150" aria-hidden="true" />
                <Icon className="h-8 w-8 text-[#FF8A8A]" aria-hidden="true" />
                <h3 className="mt-5 font-display text-2xl font-bold">{p.title}</h3>
                <p className="mt-2 text-muted">{p.text}</p>
                {p.stat && (
                  <p className="mt-5 border-t border-line pt-4 text-sm text-ink/85">
                    {p.stat}{' '}
                    <a href={p.url} target="_blank" rel="noreferrer" className="text-xs text-muted underline-offset-2 hover:text-orange-light hover:underline">
                      ({p.source})
                    </a>
                  </p>
                )}
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Solution */}
      <section className="relative py-24" aria-labelledby="solution-title">
        <div className="absolute inset-x-0 top-0 -z-10 h-full bg-gradient-to-b from-orange/[0.06] to-transparent" aria-hidden="true" />
        <div className="container-x">
          <SectionHeading eyebrow="The solution" title={<span id="solution-title">A suit that feels the rep. A coach that explains it.</span>} />
          <Stagger className="grid gap-5 md:grid-cols-3">
            {solutions.map((s, i) => {
              const Icon = solutionIcons[i];
              return (
                <StaggerItem key={s.title} className="card group relative overflow-hidden p-7 transition-colors hover:border-orange/60">
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange/15 blur-2xl transition-transform duration-500 group-hover:scale-150" aria-hidden="true" />
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange/15">
                    <Icon className="h-6 w-6 text-orange" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-muted">{s.text}</p>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* How it works preview */}
      <section className="container-x py-24" aria-labelledby="journey-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="How it works"
            title={<span id="journey-title">Eight steps. Clear lines between AI and people.</span>}
          />
          <Reveal className="mb-10">
            <Link to="/how-it-works" className="btn-ghost">
              See the full journey <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
        <Stagger as="ol" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {journey.map((s) => (
            <StaggerItem as="li" key={s.n} className="card relative flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                {s.decision ? (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-orange bg-orange/10 font-display text-sm font-bold" aria-label={`Decision step ${s.n}`}>
                    {s.n}
                  </span>
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface2 font-display text-sm font-bold" aria-label={`Step ${s.n}`}>
                    {s.n}
                  </span>
                )}
                <JourneyTag tag={s.tag} />
              </div>
              <h3 className="font-display text-lg font-bold">{s.title}</h3>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Products preview */}
      <section className="container-x py-24" aria-labelledby="shop-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Shop" title={<span id="shop-title">Start with the suit. Grow with the coach.</span>} />
          <Reveal className="mb-10">
            <Link to="/shop" className="btn-ghost">
              All products <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
        {featured.length > 0 ? (
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <StaggerItem key={p.slug}>
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <p className="text-sm text-muted">Products load from the API. Start the server to see them.</p>
        )}
      </section>

      {/* Academy preview */}
      <section className="py-24" aria-labelledby="academy-title">
        <div className="container-x">
          <div className="card relative overflow-hidden p-8 sm:p-12">
            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-orange/15 blur-3xl" aria-hidden="true" />
            <div className="relative grid gap-10 lg:grid-cols-2">
              <Reveal>
                <p className="eyebrow mb-3">Coach Academy</p>
                <h2 id="academy-title" className="h-section">
                  We train the people who make it work.
                </h2>
                <p className="lead mt-4">{academy.intro}</p>
                <Link to="/academy" className="btn-primary mt-8">
                  Explore Coach Academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Reveal>
              <Stagger className="grid grid-cols-2 gap-4 self-center">
                {academy.goals.map((g) => (
                  <StaggerItem key={g.label} className="rounded-xl border border-line bg-bg/60 p-5">
                    <Counter value={g.value} className="font-display text-3xl font-bold text-orange sm:text-4xl" />
                    <p className="mt-2 text-sm text-muted">{g.label}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
            <p className="relative mt-6 text-xs text-muted">Impact goals in 3 years. Course project estimates.</p>
          </div>
        </div>
      </section>

      {/* Ethics strip */}
      <section className="border-y border-line bg-surface/40 py-10" aria-label="Our ethics promise">
        <Marquee items={ethicsMarquee} />
        <div className="container-x mt-6 text-center">
          <Link to="/ethics" className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline">
            Read our ethics commitments
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x py-24" aria-labelledby="faq-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow="FAQ" title={<span id="faq-title">Honest answers.</span>} lead={brand.secondLine} />
          <Reveal>
            <Accordion items={faq} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
