/**
 * Test accounts for demos. The demo account comes from schema.sql; the others are
 * created by `npm run seed` (server/scripts/seed-test-users.js).
 */
export const testAccounts = [
  { label: 'Demo user', name: 'Demo User', email: 'demo@tillfailure.example', password: 'Demo2026!', role: 'user' },
  { label: 'Ana (user)', name: 'Ana Lucía Garza', email: 'ana.garza@tillfailure.example', password: 'Test2026!', role: 'user' },
  { label: 'Carlos (trainer)', name: 'Carlos Treviño Salinas', email: 'carlos.trevino@tillfailure.example', password: 'Test2026!', role: 'trainer' },
  { label: 'Mariana (user)', name: 'Mariana López Cantú', email: 'mariana.lopez@tillfailure.example', password: 'Test2026!', role: 'user' },
  { label: 'Admin', name: 'Admin TillfAIlure', email: 'admin@tillfailure.example', password: 'Test2026!', role: 'admin' },
] as const;

const FIRST = ['Sofía', 'Diego', 'Valeria', 'Emiliano', 'Regina', 'Santiago', 'Ximena', 'Mateo', 'Fernanda', 'Leonardo'];
const LAST = ['Garza', 'Treviño', 'Cantú', 'Villarreal', 'Salinas', 'González', 'Martínez', 'Elizondo', 'Rodríguez', 'Leal'];
const STREETS = ['Av. Constitución', 'Calle Padre Mier', 'Av. Garza Sada', 'Calle Hidalgo', 'Av. Lázaro Cárdenas', 'Calle Zaragoza'];
const HOODS = ['Centro', 'Obispado', 'Tecnológico', 'Del Valle', 'Cumbres', 'Contry'];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** A new random adult with a unique email, for the register form. */
export function randomTestUser() {
  const first = pick(FIRST);
  const last1 = pick(LAST);
  const last2 = pick(LAST.filter((l) => l !== last1));
  const tag = Date.now().toString(36).slice(-5);
  const year = 1975 + Math.floor(Math.random() * 30);
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
  return {
    name: `${first} ${last1} ${last2}`,
    email: `${strip(first)}.${strip(last1)}.${tag}@tillfailure.example`,
    password: 'Test2026!',
    birthDate: `${year}-${month}-${day}`,
    acceptTerms: true,
    acceptPrivacy: true,
  };
}

/** A plausible Monterrey shipping address, for the checkout form. */
export function randomTestAddress(fullName: string) {
  return {
    fullName: fullName || `${pick(FIRST)} ${pick(LAST)}`,
    phone: `81 ${1000 + Math.floor(Math.random() * 9000)} ${1000 + Math.floor(Math.random() * 9000)}`,
    street: pick(STREETS),
    extNumber: String(100 + Math.floor(Math.random() * 2400)),
    neighborhood: pick(HOODS),
    city: 'Monterrey',
    state: 'Nuevo León',
    zip: `64${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
    notes: 'Test order. Ring the bell twice.',
  };
}
