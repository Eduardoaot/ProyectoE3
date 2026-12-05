import { Router } from 'express';
import { pool } from '../db.js';
import { handler, HttpError } from '../lib/http.js';
import { PRODUCT_SIZES } from '../lib/catalog.js';

const router = Router();

export function toProduct(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortText: row.short_text,
    longText: row.long_text,
    priceMxn: row.price_mxn,
    type: row.type,
    badge: row.badge,
    sizes: PRODUCT_SIZES[row.slug] || [],
  };
}

router.get(
  '/',
  handler(async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY id');
    res.json({ products: rows.map(toProduct) });
  }),
);

router.get(
  '/:slug',
  handler(async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM products WHERE slug = ?', [req.params.slug]);
    if (!rows.length) throw new HttpError(404, 'Product not found.');
    res.json({ product: toProduct(rows[0]) });
  }),
);

export default router;
