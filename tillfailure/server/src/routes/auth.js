import { Router } from 'express';
import bcrypt from 'bcrypt';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool, withTransaction } from '../db.js';
import { handler, parse, HttpError } from '../lib/http.js';
import { startSession, endSession, sessionUserId, publicUser } from '../auth.js';

const router = Router();
const BCRYPT_COST = 12;
// Used so a login for an unknown email takes as long as one for a known email.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password-1', BCRYPT_COST);

const authLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please wait 15 minutes and try again.' },
  });

function ageOn(birthDate, today = new Date()) {
  const [y, m, d] = birthDate.split('-').map(Number);
  let age = today.getFullYear() - y;
  const beforeBirthday = today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().toLowerCase().email('Please enter a valid email.').max(160),
  password: z
    .string()
    .min(8, 'Password must have at least 8 characters.')
    .max(72, 'Password must have at most 72 characters.')
    .regex(/\d/, 'Password must include at least one number.'),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter your birth date.')
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Please enter a valid birth date.')
    .refine((v) => ageOn(v) >= 18, 'You must be 18 or older to create an account.')
    .refine((v) => ageOn(v) <= 120, 'Please enter a valid birth date.'),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Please accept the Terms and Conditions.' }) }),
  acceptPrivacy: z.literal(true, { errorMap: () => ({ message: 'Please accept the Privacy Notice.' }) }),
});

router.post(
  '/register',
  authLimiter(),
  handler(async (req, res) => {
    const data = parse(registerSchema, req.body);
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [data.email]);
    if (existing.length) throw new HttpError(409, 'An account with this email already exists. Try logging in.');

    const hash = await bcrypt.hash(data.password, BCRYPT_COST);
    const userId = await withTransaction(async (conn) => {
      const [result] = await conn.query(
        `INSERT INTO users (name, email, password_hash, birth_date, accepted_terms_at, accepted_privacy_at)
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        [data.name, data.email, hash, data.birthDate],
      );
      // Consent Center: every toggle starts OFF.
      await conn.query('INSERT INTO consents (user_id) VALUES (?)', [result.insertId]);
      return result.insertId;
    });

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
    startSession(res, userId);
    res.status(201).json({ user: publicUser(rows[0]) });
  }),
);

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(160),
  password: z.string().max(200),
});

router.post(
  '/login',
  authLimiter(),
  handler(async (req, res) => {
    const data = parse(loginSchema, req.body);
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [data.email]);
    const user = rows[0];
    const ok = await bcrypt.compare(data.password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, 'Wrong email or password.');
    startSession(res, user.id);
    res.json({ user: publicUser(user) });
  }),
);

router.post('/logout', (req, res) => {
  endSession(res);
  res.json({ ok: true });
});

router.get(
  '/me',
  handler(async (req, res) => {
    const id = sessionUserId(req);
    if (!id) return res.json({ user: null });
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (!rows.length) {
      endSession(res);
      return res.json({ user: null });
    }
    res.json({ user: publicUser(rows[0]) });
  }),
);

export default router;
