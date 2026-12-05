import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool } from '../db.js';
import { sessionUserId } from '../auth.js';
import { handler, parse } from '../lib/http.js';

const router = Router();

const reportSchema = z.object({
  category: z.enum(['wrong_advice', 'sensor', 'privacy', 'order', 'other']),
  description: z.string().trim().min(10, 'Please describe the problem in at least 10 characters.').max(2000),
  email: z
    .union([z.literal(''), z.string().trim().toLowerCase().email('Please enter a valid email or leave it empty.').max(160)])
    .optional(),
});

router.post(
  '/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many reports from this connection. Please try again later.' },
  }),
  handler(async (req, res) => {
    const data = parse(reportSchema, req.body);
    let userId = sessionUserId(req);
    if (userId) {
      const [rows] = await pool.query('SELECT id FROM users WHERE id = ?', [userId]);
      if (!rows.length) userId = null;
    }
    await pool.query('INSERT INTO problem_reports (user_id, category, description, contact_email) VALUES (?, ?, ?, ?)', [
      userId,
      data.category,
      data.description,
      data.email || null,
    ]);
    res.status(201).json({ ok: true, message: 'Thanks. A real person will review this within 72 hours.' });
  }),
);

export default router;
