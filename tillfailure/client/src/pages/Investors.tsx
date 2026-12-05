import { motion, useInView } from 'framer-motion';
import { AlertTriangle, Ban, Check, Target } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../components/ui/Avatar';
import { Counter } from '../components/ui/Counter';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { investors as inv, marketFacts, team } from '../content/site';
import { mxn } from '../lib/format';
import { useDocumentTitle } from '../lib/hooks';

/* ---------- Use of funds: animated donut ---------- */
function Donut() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [active, setActive] = useState<number | null>(null);
  const R = 74;
  const C = 2 * Math.PI * R;
  const GAP = 2; // 2px surface gap between segments
  let start = 0;
  const segments = inv.useOfFunds.map((f) => {
    const frac = f.pct / 100;
    const seg = { ...f, start, frac };
    start += frac;
    return seg;
  });
  const shown = active === null ? null : segments[active];

  return (
    <div className="grid items-center gap-10 md:grid-cols-[minmax(0,20rem)_1fr]">
      <div className="relative mx-auto w-full max-w-[20rem]">
        <svg ref={ref} viewBox="0 0 200 200" className="w-full" role="img" aria-label="Use of funds donut chart. Values listed in the legend and the table.">
          <circle cx="100" cy="100" r={R} fill="none" stroke="#1C1C1C" strokeWidth="28" />
          {segments.map((s, i) => (
            <motion.circle
              key={s.label}
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={active === i ? 34 : 28}
              transform={`rotate(${s.start * 360 - 90} 100 100)`}
              initial={{ strokeDasharray: `0 ${C}` }}
              animate={{ strokeDasharray: `${inView ? s.frac * C - GAP : 0} ${C}`, opacity: active === null || active === i ? 1 : 0.35 }}
              transition={{ strokeDasharray: { duration: 1, delay: 0.2 + i * 0.25, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.2 } }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              style={{ cursor: 'pointer', transition: 'stroke-width 200ms' }}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-14 text-center" aria-hidden="true">
          {shown ? (
            <>
              <span className="font-display text-4xl font-bold text-ink">{shown.pct}%</span>
              <span className="mt-1 text-[11px] leading-tight text-muted">{shown.label}</span>
            </>
          ) : (
            <>
              <span className="font-display text-3xl font-bold text-ink">$5M</span>
              <span className="mt-1 text-xs text-muted">MXN raise</span>
            </>
          )}
        </div>
      </div>
      <ul className="space-y-2" aria-label="Use of funds">
        {segments.map((s, i) => (
          <li key={s.label}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={`flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors ${active === i ? 'border-line bg-surface2' : 'border-transparent'}`}
            >
              <span className="h-3.5 w-3.5 shrink-0 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
              <span className="w-12 font-display text-xl font-bold text-ink">{s.pct}%</span>
              <span className="text-sm text-ink/85">{s.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Projection: animated bars (one measure, one axis) ---------- */
function ProjectionBars() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [active, setActive] = useState<number | null>(null);
  const max = 80;
  const ticks = [0, 20, 40, 60, 80];

  return (
    <div ref={ref}>
      <p className="mb-3 text-xs font-medium text-muted">Revenue, millions of MXN (simulated)</p>
      <div className="relative h-72 pl-10">
        {/* recessive grid */}
        {ticks.map((t) => (
          <div key={t} className="absolute left-10 right-0 border-t border-white/[0.06]" style={{ bottom: `${(t / max) * 100}%` }} aria-hidden="true">
            <span className="absolute -left-10 -top-2 w-8 text-right text-[11px] tabular-nums text-muted">{t}</span>
          </div>
        ))}
        <div className="relative flex h-full items-end justify-around gap-[2px]">
          {inv.projection.map((p, i) => (
            <div
              key={p.year}
              className="group relative flex h-full w-1/4 max-w-[7rem] items-end justify-center"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              aria-label={`${p.year}: $${p.revenue} million MXN revenue, ${p.jobs} direct jobs`}
            >
              <motion.div
                className="relative w-full rounded-t bg-[#FF6B1A]"
                initial={{ height: 0 }}
                animate={{ height: inView ? `${(p.revenue / max) * 100}%` : 0, opacity: active === null || active === i ? 1 : 0.45 }}
                transition={{ height: { duration: 1, delay: 0.15 + i * 0.2, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.2 } }}
              >
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-sm font-bold text-ink">${p.revenue}M</span>
              </motion.div>
              {active === i && (
                <div role="tooltip" className="absolute bottom-full z-10 mb-10 whitespace-nowrap rounded-lg border border-line bg-bg px-3 py-2 text-xs shadow-xl">
                  <p className="font-semibold text-ink">{p.year}</p>
                  <p className="text-muted">Revenue: <span className="text-ink">${p.revenue}M MXN</span></p>
                  <p className="text-muted">Direct jobs: <span className="text-ink">{p.jobs}</span></p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-around pl-10">
        {inv.projection.map((p) => (
          <div key={p.year} className="w-1/4 max-w-[7rem] text-center">
            <p className="text-sm font-semibold text-ink">{p.year}</p>
            <p className="text-xs text-muted">{p.jobs} direct jobs</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TableView({ children }: { children: ReactNode }) {
  return (
    <details className="mt-6 text-sm">
      <summary className="cursor-pointer font-semibold text-orange-light">View as table</summary>
      <div className="mt-3 overflow-x-auto">{children}</div>
    </details>
  );
}

export default function Investors() {
  useDocumentTitle('Investors');

  return (
    <>
      <div className="sticky top-16 z-30 border-y border-orange/40 bg-[#1f1006]/95 backdrop-blur" role="note">
        <p className="container-x flex items-center gap-2 py-2.5 text-xs font-medium text-orange-light sm:text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {inv.banner}
        </p>
      </div>

      <section className="container-x pb-10 pt-12 sm:pt-16">
        <SectionHeading as="h1" eyebrow="Investors" title="Safety-first fitness tech, built in Monterrey." lead={inv.tractionTitle} />

        {/* Headline numbers */}
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StaggerItem className="card relative overflow-hidden p-6 sm:col-span-2">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-orange/20 blur-3xl" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Total revenue</p>
            <Counter value={inv.totalRevenue} prefix="$" suffix=" MXN" className="mt-2 block font-display text-4xl font-bold text-ink sm:text-5xl" />
            <p className="mt-2 text-sm text-muted">{inv.netResult}</p>
          </StaggerItem>
          <StaggerItem className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Monthly recurring revenue today</p>
            <Counter value={inv.mrr} prefix="$" suffix=" MXN" className="mt-2 block font-display text-3xl font-bold text-ink" />
          </StaggerItem>
          <StaggerItem className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Gross margin</p>
            <Counter value={inv.grossMargin} suffix="%" className="mt-2 block font-display text-3xl font-bold text-ink" />
          </StaggerItem>
        </Stagger>

        {/* Traction table */}
        <Reveal className="mt-6">
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <caption className="sr-only">Traction by revenue line</caption>
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">Line</th>
                  <th scope="col" className="px-6 py-4 text-right font-semibold">Count</th>
                  <th scope="col" className="px-6 py-4 text-right font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {inv.traction.map((t) => (
                  <tr key={t.label} className="transition-colors hover:bg-surface2">
                    <th scope="row" className="px-6 py-4 font-medium">
                      {t.label}
                      {t.extra && <span className="block text-xs font-normal text-muted">{t.extra}</span>}
                    </th>
                    <td className="px-6 py-4 text-right tabular-nums">{t.count}</td>
                    <td className="px-6 py-4 text-right tabular-nums">
                      {mxn(t.amount)}
                      {t.collected && <span className="block text-xs text-muted">collected</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line font-display font-bold">
                <tr>
                  <th scope="row" className="px-6 py-4">Total revenue</th>
                  <td />
                  <td className="px-6 py-4 text-right tabular-nums text-orange">{mxn(inv.totalRevenue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Reveal>
      </section>

      {/* Unit economics + the ask */}
      <section className="container-x py-16" aria-labelledby="unit-title">
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal className="card p-7">
            <h2 id="unit-title" className="font-display text-2xl font-bold">
              Unit economics
            </h2>
            <p className="mt-1 text-sm text-muted">Smart Suit Kit</p>
            <dl className="mt-6 grid grid-cols-2 gap-5">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Price</dt>
                <dd className="font-display text-2xl font-bold">{mxn(inv.unit.price)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Cost</dt>
                <dd className="font-display text-2xl font-bold">{mxn(inv.unit.cost)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Gross margin</dt>
                <dd className="font-display text-2xl font-bold">{inv.unit.margin}%</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Customer acquisition cost through gyms</dt>
                <dd className="font-display text-2xl font-bold">about ${inv.unit.cac}</dd>
              </div>
            </dl>
          </Reveal>
          <Reveal delay={0.1} className="relative overflow-hidden rounded-2xl border-2 border-orange bg-gradient-to-br from-orange/20 to-surface p-7">
            <Target className="absolute -bottom-6 -right-6 h-40 w-40 text-orange/10" aria-hidden="true" />
            <p className="eyebrow">The ask</p>
            <p className="mt-4 font-display text-5xl font-bold sm:text-6xl">
              <Counter value={inv.ask.amount} prefix="$" />
              <span className="text-2xl"> MXN</span>
            </p>
            <p className="mt-3 text-lg">
              for <strong className="text-orange">{inv.ask.equity}% equity</strong> (valuation ${inv.ask.valuation} million MXN).
            </p>
          </Reveal>
        </div>
      </section>

      {/* Use of funds */}
      <section className="container-x py-16" aria-labelledby="funds-title">
        <SectionHeading eyebrow="Use of funds" title={<span id="funds-title">Where the $5,000,000 MXN goes.</span>} />
        <Reveal className="card p-6 sm:p-10">
          <Donut />
          <TableView>
            <table className="w-full text-left">
              <thead className="text-xs uppercase text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4">Use</th>
                  <th scope="col" className="py-2 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {inv.useOfFunds.map((f) => (
                  <tr key={f.label}>
                    <td className="py-2 pr-4">{f.label}</td>
                    <td className="py-2 text-right tabular-nums">{f.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableView>
        </Reveal>
      </section>

      {/* Projection */}
      <section className="container-x py-16" aria-labelledby="projection-title">
        <SectionHeading eyebrow="Projection (simulated)" title={<span id="projection-title">Three years to $68M MXN.</span>} lead={inv.breakEven} />
        <Reveal className="card p-6 sm:p-10">
          <ProjectionBars />
          <TableView>
            <table className="w-full text-left">
              <thead className="text-xs uppercase text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4">Year</th>
                  <th scope="col" className="py-2 text-right">Revenue (MXN)</th>
                  <th scope="col" className="py-2 text-right">Direct jobs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {inv.projection.map((p) => (
                  <tr key={p.year}>
                    <td className="py-2 pr-4">{p.year}</td>
                    <td className="py-2 text-right tabular-nums">${p.revenue}M</td>
                    <td className="py-2 text-right tabular-nums">{p.jobs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableView>
        </Reveal>
      </section>

      {/* Market context: real, sourced figures */}
      <section className="container-x py-16" aria-labelledby="context-title">
        <SectionHeading
          eyebrow="Market context"
          title={<span id="context-title">The market is real.</span>}
          lead="Published figures from INEGI, WHO and industry research. Only our own revenue and funding numbers above are simulated."
        />
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {marketFacts.map((m) => (
            <StaggerItem key={m.label} className="card flex flex-col p-6">
              <p className="font-display text-4xl font-bold text-orange">{m.value}</p>
              <p className="mt-2 flex-1 text-sm text-ink/85">{m.label}</p>
              <a href={m.url} target="_blank" rel="noreferrer" className="mt-4 text-xs text-muted underline-offset-2 hover:text-orange-light hover:underline">
                Source: {m.source}
              </a>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Market path */}
      <section className="container-x py-16" aria-labelledby="market-title">
        <SectionHeading eyebrow="Market path" title={<span id="market-title">From a niche we know to a market that needs it.</span>} />
        <Stagger as="ol" className="relative grid gap-5 md:grid-cols-3">
          {inv.marketPath.map((m, i) => (
            <StaggerItem as="li" key={m.title} className="card relative p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-orange font-display font-bold text-orange">{i + 1}</span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-muted">{m.when}</p>
              <h3 className="mt-1 font-display text-xl font-bold">{m.title}</h3>
              <p className="mt-2 text-muted">{m.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Competitors */}
      <section className="container-x py-16" aria-labelledby="comp-title">
        <SectionHeading eyebrow="Competitors" title={<span id="comp-title">What others miss.</span>} />
        <Stagger className="grid gap-4 md:grid-cols-3">
          {inv.competitors.map((c) => (
            <StaggerItem key={c.name} className="card p-6">
              <h3 className="font-display text-lg font-bold">{c.name}</h3>
              <p className="mt-2 text-sm text-muted">{c.weakness}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-4">
          <div className="flex items-start gap-4 rounded-2xl border border-orange/50 bg-orange/10 p-6">
            <Check className="mt-1 h-5 w-5 shrink-0 text-orange" aria-hidden="true" />
            <p>
              <span className="font-display font-bold text-orange-light">Our difference: </span>
              {inv.difference}
            </p>
          </div>
        </Reveal>
      </section>

      {/* Red lines */}
      <section className="container-x py-16" aria-labelledby="red-title">
        <Reveal>
          <div className="rounded-3xl border-2 border-danger/50 bg-danger/[0.06] p-8 sm:p-10">
            <h2 id="red-title" className="font-display text-3xl font-bold text-[#FF8A8A]">
              Ethical red lines for any investor
            </h2>
            <ul className="mt-6 space-y-3">
              {inv.redLines.map((r) => (
                <li key={r} className="flex items-center gap-3 text-lg">
                  <Ban className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Team */}
      <section className="container-x pb-10 pt-16" aria-labelledby="team-title">
        <SectionHeading eyebrow="Team" title={<span id="team-title">Three founders.</span>} />
        <Stagger className="grid gap-5 md:grid-cols-3">
          {team.map((m) => (
            <StaggerItem key={m.name} className="card flex flex-col items-start p-7">
              <Avatar initials={m.initials} size="lg" />
              <h3 className="mt-6 font-display text-xl font-bold">{m.name}</h3>
              <p className="mt-1 text-sm font-semibold text-orange-light">{m.role}</p>
              <p className="mt-3 text-sm text-muted">{m.bio}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  );
}
