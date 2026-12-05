import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { pool } from './db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import academyRoutes from './routes/academy.js';
import consentRoutes from './routes/consents.js';
import accountRoutes from './routes/account.js';
import reportRoutes from './routes/reports.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/academy', academyRoutes);
app.use('/api/consents', consentRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

const DB_DOWN = new Set(['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE', 'PROTOCOL_CONNECTION_LOST', 'ETIMEDOUT']);

// Error handler. Logs only method, path and error code: never bodies, passwords, cookies or tokens.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' });
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message, details: err.details });
  console.error(`[api] ${req.method} ${req.path} failed: ${err.code || err.name || 'Error'}`);
  if (DB_DOWN.has(err.code)) {
    return res.status(503).json({ error: 'The database is not available. Check the MySQL setup in the README.' });
  }
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

app.listen(config.port, () => {
  console.log(`[api] TillfAIlure API on http://localhost:${config.port}`);
  pool
    .query('SELECT COUNT(*) AS n FROM products')
    .then(([rows]) => console.log(`[api] MySQL connected to "${config.db.database}" (${rows[0].n} products).`))
    .catch((err) => console.warn(`[api] MySQL not ready (${err.code || err.name}). See README: create the database and set DB_* in .env.`));
});
