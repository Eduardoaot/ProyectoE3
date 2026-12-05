import { motion } from 'framer-motion';
import { Check, Package, PackageCheck, Truck, Home as HomeIcon } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ErrorNote, PageLoader } from '../components/ui/Spinner';
import { formatDate, mxn } from '../lib/format';
import { useApi, useDocumentTitle } from '../lib/hooks';
import type { Order } from '../lib/types';

export const DELIVERY_LABEL: Record<Order['delivery'], string> = {
  standard: 'Standard delivery',
  express: 'Express delivery',
  pickup_gym: 'Pick up at a partner gym',
};
export const PAYMENT_LABEL: Record<Order['paymentMethod'], string> = {
  on_delivery: 'Pay on delivery',
  bank_transfer: 'Bank transfer reference',
  at_gym: 'Pay at partner gym',
};

const TIMELINE = [
  { label: 'Received', icon: Check },
  { label: 'Preparing', icon: Package },
  { label: 'Shipped', icon: Truck },
  { label: 'Delivered', icon: HomeIcon },
];

export default function OrderConfirmation() {
  const { orderNumber = '' } = useParams();
  useDocumentTitle(`Order ${orderNumber}`);
  const { data, error, loading, reload } = useApi<{ order: Order }>(`/orders/${encodeURIComponent(orderNumber)}`);

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="container-x py-20">
        <ErrorNote message={error ?? 'Order not found.'} onRetry={reload} />
      </div>
    );
  }
  const o = data.order;

  return (
    <div className="container-x pb-10 pt-12 sm:pt-16">
      <div className="mx-auto max-w-3xl text-center">
        <div className="relative mx-auto h-28 w-28">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute inset-0 rounded-full border-2 border-success"
              initial={{ scale: 0.6, opacity: 0.8 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ duration: 1.6, delay: 0.4 + i * 0.3, repeat: 1 }}
              aria-hidden="true"
            />
          ))}
          <motion.div
            className="absolute inset-0 flex items-center justify-center rounded-full bg-success/15"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14 }}
          >
            <PackageCheck className="h-12 w-12 text-success" aria-hidden="true" />
          </motion.div>
        </div>
        <motion.h1 className="mt-8 font-display text-4xl font-bold sm:text-5xl" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          Order received.
        </motion.h1>
        <p className="mt-3 text-muted">
          Order number <span className="font-display font-bold text-orange">{o.orderNumber}</span> · {formatDate(o.createdAt, true)}
        </p>
        <p className="mx-auto mt-4 max-w-xl rounded-xl border border-orange/40 bg-orange/10 px-4 py-3 text-sm text-orange-light">
          Status: {o.status}. Demo store for an academic project. No real charges are made and no product will be shipped.
        </p>
      </div>

      {/* Timeline frozen at Received */}
      <section className="mx-auto mt-14 max-w-3xl" aria-label="Order status">
        <ol className="relative grid grid-cols-4">
          <div className="absolute left-[12.5%] right-[12.5%] top-6 h-0.5 bg-line" aria-hidden="true" />
          {TIMELINE.map((t, i) => {
            const done = i === 0;
            const Icon = t.icon;
            return (
              <motion.li
                key={t.label}
                className="relative flex flex-col items-center text-center"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.12 }}
                aria-current={done ? 'step' : undefined}
              >
                <span className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 ${done ? 'border-success bg-success text-bg' : 'border-line bg-surface text-muted'}`}>
                  {done && <span className="absolute inset-0 animate-pulseRing rounded-full border-2 border-success" aria-hidden="true" />}
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className={`mt-3 text-xs font-semibold sm:text-sm ${done ? 'text-success' : 'text-muted'}`}>{t.label}</span>
                <span className="sr-only">{done ? '(current status)' : '(not reached, simulated order)'}</span>
              </motion.li>
            );
          })}
        </ol>
      </section>

      <section className="mx-auto mt-14 grid max-w-3xl gap-5 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Items</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {o.items.map((i) => (
              <li key={`${i.slug}-${i.size}`} className="flex justify-between gap-3">
                <span>
                  {i.quantity} × {i.name}
                  {i.size && <span className="text-muted"> ({i.size})</span>}
                </span>
                <span className="tabular-nums">{mxn(i.unitPriceMxn * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{mxn(o.subtotalMxn)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{o.shippingMxn ? mxn(o.shippingMxn) : 'Free'}</dd></div>
            <div className="flex justify-between font-display text-lg font-bold"><dt>Total</dt><dd className="tabular-nums">{mxn(o.totalMxn)}</dd></div>
          </dl>
        </div>
        <div className="card p-6 text-sm">
          <h2 className="font-display text-lg font-bold">Delivery</h2>
          <p className="mt-4 font-medium">{o.shipping.fullName}</p>
          <p className="text-muted">
            {o.shipping.street} {o.shipping.extNumber}, {o.shipping.neighborhood}
            <br />
            {o.shipping.city}, {o.shipping.state} {o.shipping.zip}
            <br />
            {o.shipping.phone}
          </p>
          {o.shipping.notes && <p className="mt-2 text-muted">Notes: {o.shipping.notes}</p>}
          <p className="mt-4"><span className="text-muted">Delivery:</span> {DELIVERY_LABEL[o.delivery]}</p>
          <p className="mt-1"><span className="text-muted">Payment:</span> {PAYMENT_LABEL[o.paymentMethod]}</p>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/account" className="btn-primary">See my orders</Link>
        <Link to="/shop" className="btn-ghost">Keep shopping</Link>
      </div>
    </div>
  );
}
