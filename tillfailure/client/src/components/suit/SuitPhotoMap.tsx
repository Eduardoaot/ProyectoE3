import { Reveal } from '../ui/Reveal';

type Marker = { x: number; y: number; label: string; side?: 'left' | 'right' };

/** Pod positions as percentages of each photo. Placed by hand on these specific images. */
const FRONT: Marker[] = [
  { x: 42, y: 25.5, label: 'Chest pod', side: 'right' },
  { x: 41, y: 39.5, label: 'Core Pod', side: 'right' },
  { x: 33, y: 55, label: 'Right quad', side: 'left' },
  { x: 44.5, y: 54, label: 'Left quad', side: 'right' },
];
const BACK: Marker[] = [{ x: 53.5, y: 86, label: 'Lower back pod', side: 'right' }];

function Pod({ x, y, label, side = 'right' }: Marker) {
  return (
    <li className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
      <span className="absolute -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 rounded-full bg-orange/60 motion-safe:animate-ping" aria-hidden="true" />
        <span className="relative block h-4 w-4 rounded-full border-2 border-white bg-orange shadow-[0_0_18px_4px_rgba(255,106,0,0.75)]" />
      </span>
      <span
        className={`absolute top-0 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap ${
          side === 'right' ? 'left-3 flex-row' : 'right-3 flex-row-reverse'
        }`}
      >
        <span className="h-px w-6 bg-white/80" aria-hidden="true" />
        <span className="rounded-md bg-black/75 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">{label}</span>
      </span>
    </li>
  );
}

function Photo({ src, alt, markers, className }: { src: string; alt: string; markers: Marker[]; className: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-line ${className}`}>
      <img src={src} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" aria-hidden="true" />
      <ul aria-label="Sensor pod positions" className="absolute inset-0">
        {markers.map((m) => (
          <Pod key={m.label} {...m} />
        ))}
      </ul>
    </div>
  );
}

/** Real photos of compression wear with the pod positions marked on top. */
export function SuitPhotoMap() {
  return (
    <section className="container-x pt-24" aria-labelledby="on-body-title">
      <Reveal>
        <p className="eyebrow mb-3">On a real body</p>
        <h2 id="on-body-title" className="h-section max-w-3xl">
          Thin compression fabric. The pods sit where the effort is.
        </h2>
        <p className="lead mt-4 max-w-2xl">
          The suit feels like regular compression wear. Each pod sits in a pocket over the
          muscle it reads: chest, quads, glutes and lower back, with the Core Pod at the waist.
        </p>
      </Reveal>
      <Reveal delay={0.1} className="mt-10 grid gap-5 md:grid-cols-[2fr_3fr]">
        <Photo
          src="/images/suit-front.jpg"
          alt="Athlete in a black long-sleeve compression top stretching his quad, with the front sensor pods marked"
          markers={FRONT}
          className="aspect-[2/3]"
        />
        <div className="flex flex-col gap-5">
          <Photo
            src="/images/suit-back.jpg"
            alt="Back of an athlete in a black compression top with mapped panels, lifting dumbbells, with the lower back pod marked"
            markers={BACK}
            className="aspect-[3/2]"
          />
          <ul className="grid flex-1 gap-3 sm:grid-cols-2">
            {[
              ['6 sensor pods', 'Chest, both quads, both glutes and lower back. The glute pods sit under the waistband.'],
              ['1 Core Pod', 'Bluetooth and a battery for about 6 hours, at the waist. It pairs with the app.'],
              ['Mapped panels', 'Firmer knit over the back and core keeps each pod in place while you move.'],
              ['Washable', 'Take the pods out and the suit can be washed.'],
            ].map(([t, d]) => (
              <li key={t} className="card p-5">
                <p className="font-display text-lg font-bold">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
      <p className="mt-4 text-xs text-muted">
        Photos: Direct Media on{' '}
        <a href="https://stocksnap.io/photo/stretching-exercises-BIOFWEIURU" className="underline underline-offset-2 hover:text-orange-light" target="_blank" rel="noreferrer">
          StockSnap
        </a>{' '}
        (CC0). Pod markers were added to show where each sensor goes. The people shown do not wear the real suit.
      </p>
    </section>
  );
}
