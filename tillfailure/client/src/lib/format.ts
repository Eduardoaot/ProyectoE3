const nf = new Intl.NumberFormat('en-US');

/** Formats an amount as "$6,499 MXN". */
export const mxn = (amount: number) => `$${nf.format(amount)} MXN`;

export const formatDate = (iso: string | null | undefined, withTime = false) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

export const FREE_SHIPPING_FROM = 3000;
export const SHIPPING_FEE = 149;

export type Delivery = 'standard' | 'express' | 'pickup_gym';
export type PaymentMethod = 'on_delivery' | 'bank_transfer' | 'at_gym';

/** Mirrors the server rule. The server recalculates everything on confirm. */
export const shippingFor = (subtotal: number, delivery: Delivery) =>
  delivery === 'pickup_gym' ? 0 : subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
