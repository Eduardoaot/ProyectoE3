import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { pool } from './db.js';
import { handler } from './lib/http.js';

export const SESSION_COOKIE = 'tf_session';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: config.isProd,
  path: '/',
});

export function startSession(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SEVEN_DAYS_MS });
}

export function endSession(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}

/** Returns the user id in the session cookie, or null. Never logs the token. */
export function sessionUserId(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const id = Number(payload.sub);
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

/** Requires a valid session for a user that still exists. Sets req.userId. */
export const requireAuth = handler(async (req, res, next) => {
  const id = sessionUserId(req);
  if (id) {
    const [rows] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (rows.length) {
      req.userId = id;
      return next();
    }
    endSession(res);
  }
  res.status(401).json({ error: 'Please log in to continue.' });
});

export function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    birthDate: row.birth_date,
    role: row.role,
    createdAt: row.created_at,
  };
}
