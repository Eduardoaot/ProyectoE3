import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductArt } from '../components/ui/ProductArt';
import { Magnetic } from '../components/ui/Magnetic';
import { ErrorNote, PageLoader } from '../components/ui/Spinner';
import { Reveal } from '../components/ui/Reveal';
import { productExtras } from '../content/site';
import { mxn } from '../lib/format';
import { useApi, useDocumentTitle } from '../lib/hooks';
import type { Product } from '../lib/types';
import { MAX_QTY, useCart } from '../store/cart';
import { useUi } from '../store/ui';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useApi<{ product: Product }>(`/products/${encodeURIComponent(slug)}`);
  const product = data?.product;
  useDocumentTitle(product?.name ?? 'Product');
  const add = useCart((s) => s.add);
  const toast = useUi((s) => s.showToast);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  if (loading) return <PageLoader />;
  if (error || !product) {
    return (
      <div className="container-x py-20">
        <ErrorNote message={error ?? 'Product not found.'} onRetry={error ? reload : undefined} />
        <Link to="/shop" className="btn-ghost mt-6">
          Back to the shop
        </Link>
      </div>
    );
  }

  const extras = productExtras[product.slug] ?? {};
  const monthly = product.type === 'subscription' || product.type === 'business';
  const needsSize = product.sizes.length > 0;
  const selectedSize = needsSize ? (product.sizes.length === 1 ? product.sizes[0] : size) : null;

  const onAdd = () => {
    if (needsSize && !selectedSize) {
      setSizeError(true);
      return;
    }
    add({ slug: product.slug, name: product.name, type: product.type, priceMxn: product.priceMxn, size: selectedSize, quantity: qty });
    setAdded(true);
    toast(`${product.name} added to your cart.`);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="container-x pb-10 pt-10 sm:pt-14">
      <button type="button" onClick={() => navigate(-1)} className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
      </button>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="group">
          <div className="relative">
            <ProductArt slug={product.slug} large />
            {product.badge && <span className="chip absolute left-4 top-4 border-orange/60 bg-black/70 text-orange-light">{product.badge}</span>}
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 font-display text-3xl font-bold text-orange">
            {mxn(product.priceMxn)}
            {monthly && <span className="text-lg font-medium text-muted"> / month</span>}
          </p>
          <p className="lead mt-6">{product.shortText}</p>
          {product.longText && product.longText !== extras.note && <p className="mt-4 leading-relaxed text-ink/85">{product.longText}</p>}
          {extras.note && <p className="mt-4 rounded-xl border border-line bg-surface2 p-4 text-sm text-muted">{extras.note}</p>}

          {needsSize && product.sizes.length > 1 && (
            <fieldset className="mt-8">
              <legend className="label">
                Size {sizeError && <span className="field-error ml-2 inline">Please choose a size.</span>}
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <label key={s} className="cursor-pointer">
                    <input
                      type="radio"
                      name="size"
                      value={s}
                      checked={size === s}
                      onChange={() => {
                        setSize(s);
                        setSizeError(false);
                      }}
                      className="peer sr-only"
                    />
                    <span className="inline-flex min-w-[3.2rem] items-center justify-center rounded-xl border border-line bg-surface2 px-4 py-3 font-display text-sm font-semibold transition-all peer-checked:border-orange peer-checked:bg-orange peer-checked:text-bg peer-focus-visible:ring-2 peer-focus-visible:ring-orange-light hover:border-orange/60">
                      {s}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {needsSize && product.sizes.length === 1 && <p className="mt-8 text-sm text-muted">Size: {product.sizes[0]}</p>}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-line bg-surface2" role="group" aria-label="Quantity">
              <button type="button" className="rounded-full p-3 hover:text-orange disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center font-display font-bold tabular-nums" aria-live="polite">
                {qty}
              </span>
              <button type="button" className="rounded-full p-3 hover:text-orange disabled:opacity-40" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label="Increase quantity">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <Magnetic>
              <button type="button" onClick={onAdd} className="btn-primary min-w-[13rem] px-8 py-4 text-base">
                <AnimatePresence mode="wait" initial={false}>
                  {added ? (
                    <motion.span key="ok" className="inline-flex items-center gap-2" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                      <Check className="h-4 w-4" aria-hidden="true" /> Added
                    </motion.span>
                  ) : (
                    <motion.span key="add" className="inline-flex items-center gap-2" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" /> {extras.cta ?? 'Add to cart'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </Magnetic>
          </div>
          <Link to="/cart" className="mt-5 inline-block text-sm font-semibold text-orange-light underline-offset-4 hover:underline">
            Go to cart
          </Link>
          <p className="mt-8 border-t border-line pt-6 text-xs text-muted">
            Demo store for an academic project. No real charges are made and no product will be shipped.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
