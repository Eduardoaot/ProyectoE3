// Usage: npm run seed:test -w server   (or `npm run seed` from the project root)
// Creates the test accounts listed on the login page. Safe to run again: existing
// accounts get their password, role and consents reset to the values below.
import bcrypt from 'bcrypt';
import { pool } from '../src/db.js';

const PASSWORD = 'Test2026!';

const USERS = [
  { name: 'Ana Lucía Garza', email: 'ana.garza@tillfailure.example', birth: '1998-04-12', role: 'user', consents: [1, 0, 0, 0] },
  { name: 'Carlos Treviño Salinas', email: 'carlos.trevino@tillfailure.example', birth: '1990-09-03', role: 'trainer', consents: [1, 1, 1, 0] },
  { name: 'Mariana López Cantú', email: 'mariana.lopez@tillfailure.example', birth: '2001-11-27', role: 'user', consents: [0, 0, 0, 0] },
  { name: 'Admin TillfAIlure', email: 'admin@tillfailure.example', birth: '1985-02-20', role: 'admin', consents: [1, 1, 1, 1] },
];

async function main() {
  const hash = await bcrypt.hash(PASSWORD, 12);
  for (const u of USERS) {
    await pool.query(
      `INSERT INTO users (name,email,password_hash,birth_date,role,accepted_terms_at,accepted_privacy_at)
       VALUES (?,?,?,?,?,NOW(),NOW())
       ON DUPLICATE KEY UPDATE name=VALUES(name), password_hash=VALUES(password_hash), birth_date=VALUES(birth_date), role=VALUES(role)`,
      [u.name, u.email, hash, u.birth, u.role],
    );
    const [[row]] = await pool.query('SELECT id FROM users WHERE email = ?', [u.email]);
    const [suit, health, share, model] = u.consents;
    await pool.query(
      `INSERT INTO consents (user_id,suit_data,health_data,share_trainer,model_improvement) VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE suit_data=VALUES(suit_data), health_data=VALUES(health_data),
         share_trainer=VALUES(share_trainer), model_improvement=VALUES(model_improvement)`,
      [row.id, suit, health, share, model],
    );
    console.log(`ready: ${u.email} (${u.role})`);
  }
  console.log(`All test accounts use the password ${PASSWORD}`);
}

main()
  .catch((err) => {
    console.error('Seeding failed:', err.code || err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
