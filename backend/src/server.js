import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

// Gagal cepat jika database tidak dapat dijangkau.
try {
  await pool.query('SELECT 1');
} catch (err) {
  console.error('Tidak dapat terhubung ke database:', err.message);
  process.exit(1);
}

const server = app.listen(env.PORT, () => {
  console.log(`PustaLoka API berjalan di http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

const shutdown = (signal) => {
  console.log(`\n${signal} diterima, menutup server...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
