import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';
import { handler, parse, HttpError } from '../lib/http.js';

const router = Router();

const toProgram = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  audience: r.audience,
  duration: r.duration,
  description: r.description,
  priceLabel: r.price_label,
});

router.get(
  '/programs',
  handler(async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM academy_programs ORDER BY id');
    res.json({ programs: rows.map(toProgram) });
  }),
);

router.post(
  '/enroll',
  requireAuth,
  handler(async (req, res) => {
    const { slug } = parse(z.object({ slug: z.string().max(80) }), req.body);
    const [rows] = await pool.query('SELECT * FROM academy_programs WHERE slug = ?', [slug]);
    if (!rows.length) throw new HttpError(404, 'Program not found.');
    const [result] = await pool.query(
      'INSERT INTO enrollments (user_id, program_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id',
      [req.userId, rows[0].id],
    );
    res.status(result.affectedRows ? 201 : 200).json({
      enrolled: true,
      alreadyEnrolled: !result.affectedRows,
      program: toProgram(rows[0]),
    });
  }),
);

router.get(
  '/mine',
  requireAuth,
  handler(async (req, res) => {
    const [rows] = await pool.query(
      `SELECT p.*, e.created_at AS enrolled_at FROM enrollments e
         JOIN academy_programs p ON p.id = e.program_id
        WHERE e.user_id = ? ORDER BY e.created_at DESC`,
      [req.userId],
    );
    res.json({ enrollments: rows.map((r) => ({ ...toProgram(r), enrolledAt: r.enrolled_at })) });
  }),
);

export default router;
