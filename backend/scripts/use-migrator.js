// Impor PERTAMA di skrip yang butuh hak DDL (migrate, seed): alihkan kredensial DB ke user migrasi
// sebelum src/config/env.js dibaca. Jika DB_MIGRATE_USER tidak diisi, tetap memakai DB_USER.
import 'dotenv/config';

if (process.env.DB_MIGRATE_USER) {
  process.env.DB_USER = process.env.DB_MIGRATE_USER;
  process.env.DB_PASSWORD = process.env.DB_MIGRATE_PASSWORD ?? '';
}
