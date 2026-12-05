import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../db.js';
import { requireAuth, endSession, publicUser } from '../auth.js';
import { handler, parse } from '../lib/http.js';
import { toOrder, loadItems } from './orders.js';
import { toConsents } from './consents.js';

const router = Router();
router.use(requireAuth);

// ARCO: Access. Everything we hold about the user, as a JSON download.
router.get(
  '/export',
  handler(async (req, res) => {
    const id = req.userId;
    const [[user]] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    const [consentRows] = await pool.query('SELECT * FROM consents WHERE user_id = ?', [id]);
    const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY id', [id]);
    const items = await loadItems(orders.map((o) => o.id));
    const [enrollments] = await pool.query(
      `SELECT p.slug, p.title, e.created_at FROM enrollments e JOIN academy_programs p ON p.id = e.program_id
        WHERE e.user_id = ? ORDER BY e.created_at`,
      [id],
    );
    const [reports] = await pool.query(
      'SELECT category, description, contact_email, status, created_at FROM problem_reports WHERE user_id = ? ORDER BY id',
      [id],
    );

    const payload = {
      exportedAt: new Date().toISOString(),
      notice: 'TillfAIlure is a simulated startup created for the E3 course at FIME, UANL. This export contains every record linked to your account.',
      profile: {
        ...publicUser(user),
        acceptedTermsAt: user.accepted_terms_at,
        acceptedPrivacyAt: user.accepted_privacy_at,
      },
      consents: consentRows[0] ? toConsents(consentRows[0]) : null,
      orders: orders.map((o) => toOrder(o, items)),
      academyEnrollments: enrollments.map((e) => ({ slug: e.slug, title: e.title, enrolledAt: e.created_at })),
      problemReports: reports.map((r) => ({
        category: r.category,
        description: r.description,
        contactEmail: r.contact_email,
        status: r.status,
        createdAt: r.created_at,
      })),
    };

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tillfailure-my-data.json"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(JSON.stringify(payload, null, 2));
  }),
);

// ARCO: Cancellation. Deletes the user and every related row.
router.delete(
  '/',
  handler(async (req, res) => {
    parse(z.object({ confirm: z.literal('DELETE', { errorMap: () => ({ message: 'Type DELETE to confirm.' }) }) }), req.body);
    await withTransaction(async (conn) => {
      // problem_reports uses ON DELETE SET NULL, so remove them explicitly.
      await conn.query('DELETE FROM problem_reports WHERE user_id = ?', [req.userId]);
      // consents, orders (and their items) and enrollments cascade.
      await conn.query('DELETE FROM users WHERE id = ?', [req.userId]);
    });
    endSession(res);
    res.json({ deleted: true });
  }),
);

export default router;
