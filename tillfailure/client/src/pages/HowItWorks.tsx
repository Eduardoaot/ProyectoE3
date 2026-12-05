import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { ArrowDown, CornerDownLeft, ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LazySuitCanvas } from '../components/suit/LazySuitCanvas';
import { Hud } from '../components/suit/Hud';
import type { SuitMode } from '../components/suit/telemetry';
import { JourneyTag } from '../components/ui/JourneyTag';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { brand, journey, journeyBoxes, journeyTags, type JourneyStep } from '../content/site';
import { useDocumentTitle } from '../lib/hooks';

const SCROLL_SCENES: { mode: SuitMode; step: JourneyStep }[] = [
  { mode: 'good', step: journey[2] },
  { mode: 'risky', step: journey[3] },
  { mode: 'xray', step: journey[5] },
];

function StepCard({ s }: { s: JourneyStep }) {
  const yesIsStop = s.n === 5;
  return (
    <div className="card relative p-6 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        {s.decision ? (
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-orange bg-orange/10 font-display text-base font-bold shadow-[0_0_24px_-4px_rgba(255,107,26,0.6)]">
            {s.n}
          </span>
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface2 font-display text-base font-bold">{s.n}</span>
        )}
        <JourneyTag tag={s.tag} />
        {s.decision && <span className="chip border-orange/40 text-orange-light">Decision</span>}
      </div>
      <h3 className="mt-4 font-display text-2xl font-bold">{s.title}</h3>
      <p className="mt-2 text-muted">{s.text}</p>
      {s.note && <p className="mt-3 text-sm italic text-ink/70">{s.note}</p>}
      {s.decision && (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <div className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${yesIsStop ? 'border-danger/50 bg-danger/10 text-[#FF8A8A]' : 'border-orange/40 bg-orange/10 text-orange-light'}`}>
            <CornerDownLeft className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="sr-only">If yes: </span>
              {s.decision.yes}
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-success/40 bg-success/10 px-3 py-2.5 text-sm text-success">
            <ArrowDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="sr-only">If no: </span>
              {s.decision.no}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(0);
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    // Two reps per scene: squat depth follows the scroll.
    const reps = SCROLL_SCENES.length * 2;
    phaseRef.current = (1 - Math.cos(v * reps * Math.PI * 2)) / 2;
    const next = Math.min(SCROLL_SCENES.length - 1, Math.floor(v * SCROLL_SCENES.length));
    setScene((cur) => (cur === next ? cur : next));
  });

  const current = SCROLL_SCENES[scene];

  return (
    <section ref={ref} className="relative h-[320vh]" aria-label="Scroll through a set with the Smart Suit">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden lg:grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="container-x relative z-10 flex flex-col justify-center pt-6 lg:max-w-none lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <p className="eyebrow mb-4">Scroll to train</p>
          <div className="mb-6 h-1 w-full max-w-sm overflow-hidden rounded-full bg-line">
            <motion.div className="h-full origin-left bg-orange" style={{ scaleX: bar }} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={scene}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
              className="max-w-md"
              aria-live="polite"
            >
              <div className="flex items-center gap-3">
                <span className="font-display text-6xl font-bold text-orange/30">0{current.step.n}</span>
                <JourneyTag tag={current.step.tag} />
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{current.step.title}</h2>
              <p className="lead mt-3">{current.step.text}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 hidden lg:block">
            <Hud />
          </div>
        </div>
        <div className="relative min-h-0 flex-1">
          <LazySuitCanvas mode={current.mode} phaseRef={phaseRef} reducedMotion={Boolean(reduce)} className="absolute inset-0" />
        </div>
      </div>
    </section>
  );
}

function JourneyMap() {
  const [failed, setFailed] = useState(false);
  if (failed && !import.meta.env.DEV) return null;
  return (
    <section className="container-x py-20" aria-labelledby="map-title">
      <SectionHeading eyebrow="Journey map" title={<span id="map-title">The full user journey on one page.</span>} />
      <Reveal>
        {failed ? (
          <div className="card border-dashed p-10 text-center text-sm text-muted">
            Development note: add the team&apos;s <code className="text-orange-light">journey-map.png</code> to <code className="text-orange-light">client/public/</code> to show it here.
            This box is hidden in production builds.
          </div>
        ) : (
          <figure className="card overflow-hidden p-3 sm:p-5">
            <img
              src="/journey-map.png"
              alt="TillfAIlure user journey map: eight steps from putting on the suit to the trainer check, marking where AI helps, where AI suggests and a human decides, and where only humans act."
              className="w-full rounded-xl"
              loading="lazy"
              onError={() => setFailed(true)}
            />
            <figcaption className="mt-3 text-center text-xs text-muted">User journey map, Team 6, E3 course, FIME UANL.</figcaption>
          </figure>
        )}
      </Reveal>
    </section>
  );
}

export default function HowItWorks() {
  useDocumentTitle('How it works');
  return (
    <>
      <section className="container-x pb-10 pt-16 sm:pt-24">
        <SectionHeading as="h1" eyebrow="How it works" title="From the first rep to the trainer's check." lead={brand.secondLine} />
        <Reveal>
          <ul className="flex flex-wrap gap-3" aria-label="Legend">
            {(Object.keys(journeyTags) as (keyof typeof journeyTags)[]).map((k) => (
              <li key={k}>
                <JourneyTag tag={k} />
              </li>
            ))}
            <li className="chip border-orange/40 text-orange-light">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-orange" aria-hidden="true" /> Decision step
            </li>
          </ul>
        </Reveal>
      </section>

      {/* 8-step journey */}
      <section className="container-x pb-20" aria-label="The 8-step journey">
        <ol className="relative space-y-5 before:absolute before:bottom-6 before:left-[21px] before:top-6 before:w-px before:bg-gradient-to-b before:from-orange before:via-line before:to-orange/40 sm:space-y-6 lg:before:left-1/2">
          {journey.map((s, i) => (
            <li key={s.n} className={`relative pl-14 lg:w-1/2 lg:pl-0 ${i % 2 ? 'lg:ml-auto lg:pl-12' : 'lg:pr-12'}`}>
              <span
                className={`absolute left-[15px] top-8 h-3.5 w-3.5 rounded-full border-2 border-orange bg-bg lg:top-10 ${i % 2 ? 'lg:-left-[7px]' : 'lg:left-auto lg:-right-[7px]'}`}
                aria-hidden="true"
              />
              <Reveal y={36}>
                <StepCard s={s} />
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <ScrollStory />

      <JourneyMap />

      {/* Bottom boxes */}
      <section className="container-x pb-10 pt-10" aria-label="Who does what">
        <Stagger className="grid gap-5 md:grid-cols-3">
          {journeyBoxes.map((b) => (
            <StaggerItem key={b.title} className="card p-7" >
              <span className="block h-1 w-12 rounded-full" style={{ background: b.color }} aria-hidden="true" />
              <h2 className="mt-5 font-display text-2xl font-bold">{b.title}</h2>
              <p className="mt-2 text-muted">{b.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-12 flex flex-wrap gap-3">
          <Link to="/suit" className="btn-primary">
            Explore the Smart Suit in 3D <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/ethics" className="btn-ghost">
            Our ethics commitments
          </Link>
        </Reveal>
      </section>
    </>
  );
}
