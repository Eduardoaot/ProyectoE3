// Used by instalar.bat (or `npm run setup`). Prepares .env and the MySQL database.
// - Creates .env from .env.example with a random JWT_SECRET if it does not exist.
// - Asks for the MySQL password until the connection works, and saves it in .env.
// - Creates the database from server/db/schema.sql only if it does not exist yet.
// Safe to run again: it never deletes data.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const envPath = path.join(root, '.env');
const schemaPath = path.join(root, 'server/db/schema.sql');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

/** Quotes a value only when dotenv would otherwise misread it. */
function envValue(v) {
  if (v === '' || !/[\s#"'`\\]/.test(v)) return v;
  return v.includes("'") ? `"${v.replace(/"/g, '\\"')}"` : `'${v}'`;
}

function setEnvLine(key, value) {
  const text = fs.readFileSync(envPath, 'utf8');
  const line = `${key}=${envValue(value)}`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  fs.writeFileSync(envPath, re.test(text) ? text.replace(re, () => line) : `${text.trimEnd()}\n${line}\n`);
}

function readEnv() {
  return dotenv.parse(fs.readFileSync(envPath, 'utf8'));
}

async function main() {
  if (!fs.existsSync(envPath)) {
    fs.copyFileSync(path.join(root, '.env.example'), envPath);
    setEnvLine('JWT_SECRET', crypto.randomBytes(48).toString('hex'));
    console.log('[OK] Archivo .env creado con un JWT_SECRET aleatorio.');
  } else {
    console.log('[OK] Ya existe .env, se conserva.');
  }

  let env = readEnv();
  let conn;
  for (let attempt = 0; attempt < 4 && !conn; attempt++) {
    try {
      conn = await mysql.createConnection({
        host: env.DB_HOST || 'localhost',
        port: Number(env.DB_PORT || 3306),
        user: env.DB_USER || 'root',
        password: env.DB_PASSWORD || '',
        multipleStatements: true,
      });
    } catch (err) {
      if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        if (attempt === 3) break;
        const who = env.DB_USER || 'root';
        const pwd = await rl.question(
          attempt === 0 && !env.DB_PASSWORD
            ? `Escribe la contraseña de MySQL del usuario "${who}": `
            : `La contraseña de MySQL no es correcta. Escríbela de nuevo: `,
        );
        setEnvLine('DB_PASSWORD', pwd);
        env = readEnv();
      } else if (err.code === 'ECONNREFUSED') {
        console.error('[X] No se pudo conectar a MySQL. Revisa que el servicio MySQL esté encendido (Servicios de Windows, "MySQL80").');
        process.exitCode = 1;
        return;
      } else {
        console.error(`[X] Error de MySQL: ${err.code || err.message}`);
        process.exitCode = 1;
        return;
      }
    }
  }
  if (!conn) {
    console.error('[X] No se pudo entrar a MySQL con esa contraseña. Corrige DB_PASSWORD en .env y vuelve a ejecutar instalar.bat.');
    process.exitCode = 1;
    return;
  }
  console.log('[OK] Conectado a MySQL.');

  const [tables] = await conn.query(
    "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = 'tillfailure' AND table_name = 'products'",
  );
  if (tables[0].n > 0) {
    console.log('[OK] La base de datos "tillfailure" ya existe. No se modificó.');
  } else {
    await conn.query(fs.readFileSync(schemaPath, 'utf8'));
    console.log('[OK] Base de datos "tillfailure" creada con productos, programas y el usuario demo.');
  }
  await conn.end();
}

main()
  .catch((err) => {
    console.error(`[X] ${err.code || err.message}`);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
