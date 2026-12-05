import './use-migrator.js'; // hak DDL: pakai DB_MIGRATE_USER bila diisi
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { env } from '../src/config/env.js';

const fresh = process.argv.includes('--fresh');

if (fresh && env.isProd) {
  console.error('Menolak --fresh pada NODE_ENV=production.');
  process.exit(1);
}

const conn = await mysql.createConnection({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  charset: 'utf8mb4',
  multipleStatements: true,
});

try {
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${env.DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.query(`USE \`${env.DB_NAME}\``);

  if (fresh) {
    await conn.query(
      'SET FOREIGN_KEY_CHECKS = 0; DROP TABLE IF EXISTS borrowings, books, categories, users; SET FOREIGN_KEY_CHECKS = 1;'
    );
    console.log('Tabel lama dihapus.');
  }

  await conn.query(await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8'));
  console.log(`Skema siap pada database "${env.DB_NAME}".`);
} finally {
  await conn.end();
}
