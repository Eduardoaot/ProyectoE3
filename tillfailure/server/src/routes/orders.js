import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { pool, withTransaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { handler, parse, HttpError } from '../lib/http.js';
import { PRODUCT_SIZES, shippingFor, orderNumberFor } from '../lib/catalog.js';

const router = Router();
router.use(requireAuth);

const text = (min, max, msg) => z.string().trim().min(min, msg).max(max);

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().max(80),
        size: z.string().max(20).nullish(),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, 'Your cart is empty.')
    .max(20),
  shipping: z.object({
    fullName: text(2, 120, 'Please enter the full name.'),
    phone: z.string().trim().regex(/^[0-9+()\s-]{10,20}$/, 'Please enter a valid phone number.'),
    street: text(2, 160, 'Please enter the street.'),
    extNumber: text(1, 20, 'Please enter the number.'),
    neighborhood: text(2, 120, 'Please enter the neighborhood.'),
    city: text(2, 80, 'Please enter the city.'),
    state: text(2, 80, 'Please choose the state.'),
    zip: z.string().trim().regex(/^\d{5}$/, 'ZIP code must have 5 digits.'),
    notes: z.string().trim().max(300).optional().default(''),
  }),
  delivery: z.enum(['standard', 'express', 'pickup_gym']),
  paymentMethod: z.enum(['on_delivery', 'bank_transfer', 'at_gym']),
});

async function loadItems(orderIds) {
  if (!orderIds.length) return [];
  const [rows] = await pool.query(
    `SELECT oi.order_id, oi.size, oi.quantity, oi.unit_price_mxn, p.slug, p.name, p.type
       FROM order_items oi JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id IN (?) ORDER BY oi.id`,
    [orderIds],
  );
  return rows;
}

function toOrder(row, itemRows) {
  return {
    orderNumber: row.order_number,
    status: row.status,
    createdAt: row.created_at,
    shipping: {
      fullName: row.full_name,
      phone: row.phone,
      street: row.street,
      extNumber: row.ext_number,
      neighborhood: row.neighborhood,
      city: row.city,
      state: row.state,
      zip: row.zip,
      notes: row.notes,
    },
    delivery: row.delivery,
    paymentMethod: row.payment_method,
    subtotalMxn: row.subtotal_mxn,
    shippingMxn: row.shipping_mxn,
    totalMxn: row.total_mxn,
    items: itemRows
      .filter((i) => i.order_id === row.id)
      .map((i) => ({
        slug: i.slug,
        name: i.name,
        type: i.type,
        size: i.size,
        quantity: i.quantity,
        unitPriceMxn: i.unit_price_mxn,
      })),
  };
}

router.post(
  '/',
  handler(async (req, res) => {
    const data = parse(orderSchema, req.body);
    const slugs = [...new Set(data.items.map((i) => i.slug))];
    const [products] = await pool.query('SELECT id, slug, name, price_mxn FROM products WHERE slug IN (?)', [slugs]);
    const bySlug = new Map(products.map((p) => [p.slug, p]));

    // Prices always come from the database, never from the client.
    const lines = data.items.map((item) => {
      const product = bySlug.get(item.slug);
      if (!product) throw new HttpError(400, 'One of the products in your cart is no longer available.');
      const sizes = PRODUCT_SIZES[item.slug] || [];
      let size = null;
      if (sizes.length) {
        if (!item.size || !sizes.includes(item.size)) throw new HttpError(400, `Please choose a valid size for ${product.name}.`);
        size = item.size;
      }
      return { productId: product.id, size, quantity: item.quantity, unitPrice: product.price_mxn };
    });

    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    const shipping = shippingFor(subtotal, data.delivery);
    const total = subtotal + shipping;
    const s = data.shipping;

    const orderNumber = await withTransaction(async (conn) => {
      const temp = `TMP-${crypto.randomBytes(7).toString('hex')}`;
      const [result] = await conn.query(
        `INSERT INTO orders (order_number, user_id, full_name, phone, street, ext_number, neighborhood, city, state, zip,
                             notes, delivery, payment_method, subtotal_mxn, shipping_mxn, total_mxn, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SIMULATED')`,
        [temp, req.userId, s.fullName, s.phone, s.street, s.extNumber, s.neighborhood, s.city, s.state, s.zip,
          s.notes || null, data.delivery, data.paymentMethod, subtotal, shipping, total],
      );
      const number = orderNumberFor(result.insertId);
      await conn.query('UPDATE orders SET order_number = ? WHERE id = ?', [number, result.insertId]);
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, size, quantity, unit_price_mxn) VALUES ?',
        [lines.map((l) => [result.insertId, l.productId, l.size, l.quantity, l.unitPrice])],
      );
      return number;
    });

    res.status(201).json({ orderNumber, totalMxn: total });
  }),
);

router.get(
  '/mine',
  handler(async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [req.userId]);
    const items = await loadItems(rows.map((r) => r.id));
    res.json({ orders: rows.map((r) => toOrder(r, items)) });
  }),
);

router.get(
  '/:orderNumber',
  handler(async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM orders WHERE order_number = ? AND user_id = ?', [
      String(req.params.orderNumber).slice(0, 20),
      req.userId,
    ]);
    if (!rows.length) throw new HttpError(404, 'Order not found.');
    const items = await loadItems([rows[0].id]);
    res.json({ order: toOrder(rows[0], items) });
  }),
);

export { toOrder, loadItems };
export default router;
