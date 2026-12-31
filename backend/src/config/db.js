import mysql from 'mysql2/promise';
import { env } from './env.js';

const sslCa = env.DB_SSL_CA?.trim();
const sslConfig = env.DB_SSL
  ? {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
      ...(sslCa ? { ca: sslCa.replace(/\\n/g, '\n') } : {}),
    }
  : undefined;

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  charset: 'utf8mb4',
  timezone: 'Z', // Date <-> DATETIME selalu dalam UTC
  decimalNumbers: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(sslConfig ? { ssl: sslConfig } : {}),
});

// Pastikan CURRENT_TIMESTAMP / NOW() di sesi juga UTC.
pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));

/**
 * Jalankan fn(conn) di dalam transaksi. COMMIT jika sukses, ROLLBACK jika melempar error.
 */
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}