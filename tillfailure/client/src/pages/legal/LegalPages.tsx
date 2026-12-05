import { motion } from 'framer-motion';
import { useEffect, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { aiDisclosure, privacy, terms, type LegalDoc } from '../../content/legal';
import { useDocumentTitle } from '../../lib/hooks';
import { useUi } from '../../store/ui';

const DOCS = [
  { to: '/legal/terms', label: 'Terms and Conditions' },
  { to: '/legal/privacy', label: 'Privacy Notice' },
  { to: '/legal/ai-disclosure', label: 'AI Disclosure' },
];

function LegalPage({ doc, path }: { doc: LegalDoc; path: string }) {
  useDocumentTitle(doc.title);
  const [active, setActive] = useState(doc.sections[0]?.id);
  const openReport = useUi((s) => s.openReport);

  // Highlight the section in view.
  useEffect(() => {
    const els = doc.sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -65% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [doc]);

  const jump = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    el.focus({ preventScroll: true });
    setActive(id);
  };

  return (
    <div className="container-x pb-10 pt-12 sm:pt-16">
      <nav aria-label="Legal documents" className="mb-10 flex flex-wrap gap-2">
        {DOCS.map((d) => (
          <Link
            key={d.to}
            to={d.to}
            aria-current={d.to === path ? 'page' : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              d.to === path ? 'border-orange bg-orange text-bg' : 'border-line text-muted hover:border-orange/60 hover:text-ink'
            }`}
          >
            {d.label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <nav aria-label="Table of contents" className="card p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Contents</p>
            <ol className="max-h-[60vh] space-y-0.5 overflow-y-auto text-sm">
              {doc.sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={jump(s.id)}
                    aria-current={active === s.id ? 'location' : undefined}
                    className={`relative flex gap-2 rounded-lg px-3 py-1.5 transition-colors ${active === s.id ? 'text-ink' : 'text-muted hover:text-ink'}`}
                  >
                    {active === s.id && <motion.span layoutId="toc-active" className="absolute inset-0 rounded-lg bg-surface2" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <span className="relative w-5 shrink-0 tabular-nums text-orange">{i + 1}.</span>
                    <span className="relative">{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="prose-legal max-w-3xl">
          <h1 className="font-display text-4xl font-bold sm:text-5xl">{doc.title}</h1>
          <p className="mt-3 text-sm text-muted">{doc.updated}</p>
          {doc.intro && <p className="mt-4 rounded-xl border border-line bg-surface p-4">{doc.intro}</p>}
          <div className="mt-10 space-y-10">
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} tabIndex={-1} className="scroll-mt-24 focus:outline-none">
                <h2 className="font-display text-2xl font-bold">
                  <span className="mr-2 text-orange">{i + 1}.</span>
                  {s.title}
                </h2>
                {s.list && (
                  <ul className="mt-3 space-y-2">
                    {s.list.map((li) => (
                      <li key={li} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden="true" />
                        <span>{li}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.paragraphs?.map((p) => (
                  <p key={p} className="mt-3">
                    {p}
                  </p>
                ))}
                {s.id === 'report-a-problem' && (
                  <button type="button" onClick={openReport} className="btn-primary mt-5">
                    Report a problem
                  </button>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}

export const Terms = () => <LegalPage doc={terms} path="/legal/terms" />;
export const Privacy = () => <LegalPage doc={privacy} path="/legal/privacy" />;
export const AiDisclosure = () => <LegalPage doc={aiDisclosure} path="/legal/ai-disclosure" />;
