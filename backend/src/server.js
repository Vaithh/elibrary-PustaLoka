import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

// Gagal cepat jika database tidak dapat dijangkau.
try {
  await pool.query('SELECT 1');
} catch (err) {
  const detail = err.code ? `[${err.code}] ${err.message}` : (err.message || String(err));
  console.error('Tidak dapat terhubung ke database:', detail);
  process.exit(1);
}

const host = '0.0.0.0';
const server = app.listen(env.PORT, host, () => {
  const url = env.isProd ? `http://${host}:${env.PORT}` : `http://localhost:${env.PORT}`;
  console.log(`PustaLoka API berjalan di ${url} (${env.NODE_ENV})`);
});

server.on('error', (err) => {
  console.error('Gagal menjalankan server:', err.message);
  process.exit(1);
});

let shuttingDown = false;
const shutdown = (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${signal} diterima, menutup server...`);
  server.close(async () => {
    try {
      await pool.end();
      process.exit(0);
    } catch (err) {
      console.error('Gagal menutup pool database:', err.message);
      process.exit(1);
    }
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));