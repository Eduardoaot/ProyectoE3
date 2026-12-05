import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductArt } from '../ui/ProductArt';
import { mxn } from '../../lib/format';
import type { Product } from '../../lib/types';

const TYPE_LABEL: Record<Product['type'], string> = {
  hardware: 'Hardware',
  subscription: 'Subscription',
  business: 'For gyms',
  service: 'Service',
};

export function ProductCard({ product }: { product: Product }) {
  const monthly = product.type === 'subscription' || product.type === 'business';
  return (
    <Link
      to={`/shop/${product.slug}`}
      className="card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-orange/60 hover:shadow-[0_24px_60px_-30px_rgba(255,107,26,0.55)] focus-visible:border-orange"
    >
      <div className="relative">
        <ProductArt slug={product.slug} className="rounded-none border-0" />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="chip border-white/15 bg-black/60 text-ink backdrop-blur">{TYPE_LABEL[product.type]}</span>
          {product.badge && <span className="chip border-orange bg-orange text-bg">{product.badge}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold">{product.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{product.shortText}</p>
        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          <p className="font-display text-xl font-bold">
            {mxn(product.priceMxn)}
            {monthly && <span className="text-sm font-medium text-muted"> / month</span>}
          </p>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-light transition-transform duration-300 group-hover:translate-x-1">
            View <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
