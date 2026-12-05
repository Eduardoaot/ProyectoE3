import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DemoBanner } from '../components/ui/DemoBanner';
import { ProductArt } from '../components/ui/ProductArt';
import { FREE_SHIPPING_FROM, mxn, shippingFor } from '../lib/format';
import { useDocumentTitle } from '../lib/hooks';
import { cartSubtotal, MAX_QTY, useCart } from '../store/cart';
import { useAuth } from '../store/auth';

export function OrderSummary({ shipping, label = 'Shipping' }: { shipping: number; label?: string }) {
  const items = useCart((s) => s.items);
  const subtotal = cartSubtotal(items);
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="font-medium tabular-nums">{mxn(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">{label}</dt>
        <dd className="font-medium tabular-nums">{shipping === 0 ? 'Free' : mxn(shipping)}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-3 font-display text-lg font-bold">
        <dt>Total</dt>
        <dd className="tabular-nums">{mxn(subtotal + shipping)}</dd>
      </div>
    </dl>
  );
}

export default function Cart() {
  useDocumentTitle('Cart');
  const { items, setQuantity, remove } = useCart();
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal, 'standard');
  const missing = Math.max(0, FREE_SHIPPING_FROM - subtotal);

  return (
    <>
      <DemoBanner />
      <div className="container-x pb-10 pt-10 sm:pt-14">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Your cart</h1>
        {items.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card mt-10 flex flex-col items-center p-12 text-center">
            <ShoppingBag className="h-14 w-14 animate-floaty text-orange" aria-hidden="true" />
            <p className="mt-5 font-display text-2xl font-bold">Your cart is empty.</p>
            <p className="mt-2 text-muted">Start with the Smart Suit Kit or the Sensor Bands Lite.</p>
            <Link to="/shop" className="btn-primary mt-8">
              Go to the shop
            </Link>
          </motion.div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]">
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {items.map((i) => (
                  <motion.li
                    key={`${i.slug}-${i.size}`}
                    layout
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 40, height: 0, marginTop: 0 }}
                    className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="w-full sm:w-28">
                      <ProductArt slug={i.slug} />
                    </div>
                    <div className="flex-1">
                      <Link to={`/shop/${i.slug}`} className="font-display text-lg font-bold hover:text-orange-light">
                        {i.name}
                      </Link>
                      {i.size && <p className="text-sm text-muted">Size: {i.size}</p>}
                      <p className="mt-1 text-sm text-muted">{mxn(i.priceMxn)} each</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-full border border-line bg-surface2" role="group" aria-label={`Quantity of ${i.name}`}>
                        <button type="button" className="rounded-full p-2.5 hover:text-orange disabled:opacity-40" onClick={() => setQuantity(i.slug, i.size, i.quantity - 1)} disabled={i.quantity <= 1} aria-label="Decrease quantity">
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-semibold tabular-nums">{i.quantity}</span>
                        <button type="button" className="rounded-full p-2.5 hover:text-orange disabled:opacity-40" onClick={() => setQuantity(i.slug, i.size, i.quantity + 1)} disabled={i.quantity >= MAX_QTY} aria-label="Increase quantity">
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="w-32 text-right font-display font-bold tabular-nums">{mxn(i.priceMxn * i.quantity)}</p>
                      <button type="button" className="rounded-full p-2.5 text-muted hover:bg-danger/10 hover:text-danger" onClick={() => remove(i.slug, i.size)} aria-label={`Remove ${i.name}`}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <aside className="card h-fit p-6 lg:sticky lg:top-32" aria-label="Order summary">
              <h2 className="mb-5 font-display text-xl font-bold">Summary</h2>
              <OrderSummary shipping={shipping} label="Estimated shipping" />
              {missing > 0 ? (
                <div className="mt-5">
                  <p className="text-xs text-muted">Add {mxn(missing)} more for free shipping.</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                    <motion.div className="h-full bg-orange" initial={{ width: 0 }} animate={{ width: `${(subtotal / FREE_SHIPPING_FROM) * 100}%` }} />
                  </div>
                </div>
              ) : (
                <p className="mt-5 text-xs text-success">You get free shipping.</p>
              )}
              <button type="button" className="btn-primary mt-6 w-full" onClick={() => navigate('/checkout')}>
                {user ? 'Checkout' : 'Log in to check out'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 text-center text-xs text-muted">Pickup at a partner gym is always free.</p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
