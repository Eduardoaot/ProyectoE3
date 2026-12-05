// Size options per product (content pack, sections 5 and 6). Products not listed have no size.
export const PRODUCT_SIZES = {
  'smart-suit-kit': ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', 'Adaptive Fit'],
  'sensor-bands-lite': ['One size'],
};

export const FREE_SHIPPING_FROM_MXN = 3000;
export const SHIPPING_MXN = 149;

export function shippingFor(subtotal, delivery) {
  if (delivery === 'pickup_gym') return 0;
  return subtotal >= FREE_SHIPPING_FROM_MXN ? 0 : SHIPPING_MXN;
}

export function orderNumberFor(id) {
  return `TF-2026-${String(id).padStart(6, '0')}`;
}
