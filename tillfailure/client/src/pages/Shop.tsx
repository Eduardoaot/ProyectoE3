import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { ProductCard } from '../components/shop/ProductCard';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ErrorNote, PageLoader } from '../components/ui/Spinner';
import { Reveal } from '../components/ui/Reveal';
import { Accordion } from '../components/ui/Accordion';
import { faq, shopFilters } from '../content/site';
import { useApi, useDocumentTitle } from '../lib/hooks';
import type { Product } from '../lib/types';

type FilterId = (typeof shopFilters)[number]['id'];

const matches = (p: Product, f: FilterId) => {
  if (f === 'all') return true;
  if (f === 'hardware') return p.type === 'hardware';
  if (f === 'subscriptions') return p.type === 'subscription';
  return p.type === 'business' || p.slug === 'trainer-mode-monthly';
};

export default function Shop() {
  useDocumentTitle('Shop');
  const [filter, setFilter] = useState<FilterId>('all');
  const { data, error, loading, reload } = useApi<{ products: Product[] }>('/products');
  const products = (data?.products ?? []).filter((p) => matches(p, filter));

  return (
    <div className="container-x pb-10 pt-12 sm:pt-16">
      <SectionHeading as="h1" eyebrow="Shop" title="Train safe. Train smart." lead="Prices in Mexican pesos. Shipping is free over $3,000 MXN." />

      <Reveal>
        <div role="group" aria-label="Filter products" className="mb-10 flex flex-wrap gap-2">
          {shopFilters.map((f) => {
            const active = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`relative rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                  active ? 'border-orange text-bg' : 'border-line text-muted hover:border-orange/60 hover:text-ink'
                }`}
              >
                {active && <motion.span layoutId="shop-filter" className="absolute inset-0 rounded-full bg-orange" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{f.label}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {loading && <PageLoader />}
      {error && <ErrorNote message={error} onRetry={reload} />}
      {!loading && !error && (
        <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {products.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: i * 0.05 } }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <section className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.6fr]" aria-labelledby="shop-faq">
        <SectionHeading eyebrow="FAQ" title={<span id="shop-faq">Before you buy.</span>} />
        <Reveal>
          <Accordion items={faq} />
        </Reveal>
      </section>
    </div>
  );
}
