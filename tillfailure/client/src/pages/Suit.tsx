import { useReducedMotion } from 'framer-motion';
import { Activity, ArrowRight, Bluetooth, Cpu, Move3d } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LazySuitCanvas, PauseButton } from '../components/suit/LazySuitCanvas';
import { ModeSwitcher } from '../components/suit/ModeSwitcher';
import { Hud } from '../components/suit/Hud';
import { SuitPhotoMap } from '../components/suit/SuitPhotoMap';
import type { SuitMode } from '../components/suit/telemetry';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { sensors, sizeGuide } from '../content/site';
import { useDocumentTitle } from '../lib/hooks';

const sensorIcons = [Move3d, Activity, Bluetooth, Cpu];

const MODE_HELP: Record<SuitMode, string> = {
  good: 'Good rep: every pod glows orange while the suit reads your set.',
  risky: 'Risky rep: when the knees cave in or the lower back rounds, the quad and lower back pods turn red and the suit vibrates.',
  xray: 'X-ray: see the 6 sensor pods and how each one links to the Core Pod.',
};

export default function SuitPage() {
  useDocumentTitle('Smart Suit');
  const reduce = useReducedMotion();
  const [params] = useSearchParams();
  const initialMode = params.get('mode');
  // Deep links such as /suit?mode=risky help during a live pitch.
  const [mode, setMode] = useState<SuitMode>(initialMode === 'risky' || initialMode === 'xray' ? initialMode : 'good');
  const [paused, setPaused] = useState(Boolean(reduce));

  return (
    <>
      <section className="container-x pb-6 pt-12 sm:pt-16">
        <SectionHeading
          as="h1"
          eyebrow="The Smart Suit"
          title="Six sensor pods. One Core Pod."
          lead="A training suit with motion and muscle sensors that vibrates when a move looks risky. Drag to rotate the suit and switch modes to see what the suit feels."
        />
      </section>

      <section className="container-x" aria-label="Interactive 3D viewer">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-surface to-bg">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" aria-hidden="true" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <ModeSwitcher mode={mode} onChange={setMode} layoutId="suit-mode" />
            <PauseButton paused={paused} onToggle={() => setPaused((p) => !p)} />
          </div>
          <p className="relative z-10 px-5 text-sm text-muted" aria-live="polite">
            {MODE_HELP[mode]}
          </p>
          <div className="lg:grid lg:grid-cols-[1fr_auto]">
            <LazySuitCanvas
              subject="garment"
              mode={mode}
              orbit
              paused={paused}
              reducedMotion={Boolean(reduce)}
              className="h-[62vh] min-h-[420px] w-full lg:h-[72vh]"
              label={`3D Smart Suit viewer in ${mode === 'xray' ? 'X-ray' : mode === 'risky' ? 'Risky rep' : 'Good rep'} mode`}
            />
            <div className="relative z-10 border-t border-line p-4 sm:p-5 lg:w-[22rem] lg:border-l lg:border-t-0 lg:pt-10">
              <Hud />
            </div>
          </div>
        </div>
      </section>

      <SuitPhotoMap />

      {/* Sensors */}
      <section className="container-x py-24" aria-labelledby="sensors-title">
        <SectionHeading eyebrow="Inside the suit" title={<span id="sensors-title">What each part measures.</span>} />
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sensors.map((s, i) => {
            const Icon = sensorIcons[i];
            return (
              <StaggerItem key={s.title} className="card group p-6 transition-colors hover:border-orange/60">
                <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-orange/15">
                  <span className="absolute inset-0 rounded-xl border border-orange/50 opacity-0 group-hover:animate-pulseRing group-hover:opacity-100" aria-hidden="true" />
                  <Icon className="h-6 w-6 text-orange" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Size guide */}
      <section className="container-x pb-10" aria-labelledby="size-title">
        <div className="card grid gap-10 p-8 sm:p-10 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow mb-3">Size guide</p>
            <h2 id="size-title" className="h-section">
              XS to 4XL, plus Adaptive Fit.
            </h2>
            <p className="lead mt-4">{sizeGuide.adaptive}</p>
            <p className="mt-6 rounded-xl border border-orange/40 bg-orange/10 p-4 text-sm text-orange-light">{sizeGuide.note}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="grid grid-cols-4 gap-3" aria-label="Available sizes">
              {sizeGuide.sizes.map((s) => (
                <li key={s} className="flex aspect-square items-center justify-center rounded-xl border border-line bg-surface2 font-display text-lg font-bold transition-colors hover:border-orange hover:text-orange">
                  {s}
                </li>
              ))}
              <li className="col-span-4 flex items-center justify-center rounded-xl border border-orange/60 bg-orange/10 py-4 font-display text-lg font-bold text-orange-light">
                Adaptive Fit
              </li>
            </ul>
            <Link to="/shop/smart-suit-kit" className="btn-primary mt-6 w-full">
              Shop the Smart Suit <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
