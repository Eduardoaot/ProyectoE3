import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';
import { handler, parse, HttpError } from '../lib/http.js';

const router = Router();
router.use(requireAuth);

export const toConsents = (r) => ({
  suitData: Boolean(r.suit_data),
  healthData: Boolean(r.health_data),
  shareTrainer: Boolean(r.share_trainer),
  modelImprovement: Boolean(r.model_improvement),
  updatedAt: r.updated_at,
});

async function readConsents(userId) {
  // Every user gets a row with all toggles OFF if it is missing.
  await pool.query('INSERT IGNORE INTO consents (user_id) VALUES (?)', [userId]);
  const [rows] = await pool.query('SELECT * FROM consents WHERE user_id = ?', [userId]);
  return toConsents(rows[0]);
}

router.get(
  '/',
  handler(async (req, res) => {
    res.json({ consents: await readConsents(req.userId) });
  }),
);

const COLUMNS = {
  suitData: 'suit_data',
  healthData: 'health_data',
  shareTrainer: 'share_trainer',
  modelImprovement: 'model_improvement',
};

const updateSchema = z
  .object({
    suitData: z.boolean(),
    healthData: z.boolean(),
    shareTrainer: z.boolean(),
    modelImprovement: z.boolean(),
  })
  .partial()
  .strict();

router.put(
  '/',
  handler(async (req, res) => {
    const data = parse(updateSchema, req.body);
    const keys = Object.keys(data);
    if (!keys.length) throw new HttpError(400, 'No consent to update.');
    await readConsents(req.userId);
    const sets = keys.map((k) => `${COLUMNS[k]} = ?`).join(', ');
    await pool.query(`UPDATE consents SET ${sets}, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`, [
      ...keys.map((k) => (data[k] ? 1 : 0)),
      req.userId,
    ]);
    res.json({ consents: await readConsents(req.userId) });
  }),
);

export default router;
