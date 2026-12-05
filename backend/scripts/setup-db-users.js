// Membuat database + dua user MySQL/MariaDB berhak minimal, memakai akun admin (mis. root) SEKALI SAJA.
//   npm run db:setup-users
//   npm run db:setup-users -- --admin-user=root --admin-password=rahasia
//   npm run db:setup-users -- --db=elibrary --db=elibrary_test     (beri akses ke beberapa database)
//
// Kredensial admin TIDAK dibaca dari .env dan tidak disimpan. Bisa dari argumen di atas, atau
// variabel lingkungan DB_ADMIN_USER / DB_ADMIN_PASSWORD (bawaan: root tanpa password, setelan XAMPP).
//
//   DB_USER         -> hanya SELECT, INSERT, UPDATE, DELETE   (runtime aplikasi)
//   DB_MIGRATE_USER -> ALL PRIVILEGES pada database tsb saja   (migrate / seed / reset)
// Aman dijalankan berulang: password disinkronkan dengan .env, hak akses ditetapkan ulang.
import 'dotenv/config';
import mysql from 'mysql2/promise';

const args = process.argv.slice(2);
const opt = (name) => args.filter((a) => a.startsWith(`--${name}=`)).map((a) => a.slice(name.length + 3));

const e = process.env;
const adminUser = opt('admin-user')[0] ?? e.DB_ADMIN_USER ?? 'root';
const adminPassword = opt('admin-password')[0] ?? e.DB_ADMIN_PASSWORD ?? '';
const databases = opt('db').length ? opt('db') : [e.DB_NAME || 'elibrary'];
const hosts = opt('host').length ? opt('host') : ['localhost', '127.0.0.1', '::1'];

const appUser = { name: e.DB_USER, password: e.DB_PASSWORD, grants: 'SELECT, INSERT, UPDATE, DELETE', label: 'app' };
const migUser = { name: e.DB_MIGRATE_USER, password: e.DB_MIGRATE_PASSWORD, grants: 'ALL PRIVILEGES', label: 'migrasi' };

const fail = (msg) => {
  console.error(`Gagal: ${msg}`);
  process.exit(1);
};

for (const u of [appUser, migUser]) {
  if (!u.name || !u.password)
    fail('DB_USER, DB_PASSWORD, DB_MIGRATE_USER, DB_MIGRATE_PASSWORD wajib diisi di .env (jalankan `npm run env:init`).');
  if (!/^[A-Za-z0-9_]{1,32}$/.test(u.name)) fail(`nama user "${u.name}" tidak valid (huruf/angka/_ maks 32).`);
  if (u.name.toLowerCase() === 'root') fail('user aplikasi/migrasi tidak boleh root.');
  if (u.password.length < 12) fail(`password user ${u.label} minimal 12 karakter.`);
}
if (appUser.name === migUser.name) fail('DB_USER dan DB_MIGRATE_USER harus berbeda.');
for (const d of databases) if (!/^[A-Za-z0-9_]{1,64}$/.test(d)) fail(`nama database "${d}" tidak valid.`);

let conn;
try {
  conn = await mysql.createConnection({
    host: e.DB_HOST || 'localhost',
    port: Number(e.DB_PORT) || 3306,
    user: adminUser,
    password: adminPassword,
    charset: 'utf8mb4',
  });
} catch (err) {
  fail(`tidak bisa masuk sebagai admin "${adminUser}": ${err.message}\n  Beri --admin-user/--admin-password yang benar.`);
}

try {
  for (const db of databases) {
    await conn.query('CREATE DATABASE IF NOT EXISTS ?? DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [db]);
  }

  for (const u of [appUser, migUser]) {
    for (const host of hosts) {
      await conn.query('CREATE USER IF NOT EXISTS ?@? IDENTIFIED BY ?', [u.name, host, u.password]);
      await conn.query('ALTER USER ?@? IDENTIFIED BY ?', [u.name, host, u.password]);
      for (const db of databases) {
        // "_" pada GRANT db-level adalah wildcard; di-escape agar hanya cocok dengan nama persis.
        const target = db.replace(/_/g, '\\_');
        try {
          await conn.query('REVOKE ALL PRIVILEGES ON ??.* FROM ?@?', [target, u.name, host]);
        } catch (err) {
          if (err.errno !== 1141) throw err; // 1141 = belum ada grant, abaikan
        }
        await conn.query(`GRANT ${u.grants} ON ??.* TO ?@?`, [target, u.name, host]);
      }
    }
  }
  await conn.query('FLUSH PRIVILEGES');

  console.log(`Database: ${databases.join(', ')}`);
  for (const u of [appUser, migUser]) {
    const [rows] = await conn.query('SHOW GRANTS FOR ?@?', [u.name, hosts[0]]);
    console.log(`\nUser ${u.label} (${u.name}@${hosts.join(' | ')}):`);
    for (const r of rows) console.log('  ' + Object.values(r)[0].replace(/IDENTIFIED BY .*$/, 'IDENTIFIED BY <disembunyikan>'));
  }
  console.log('\nSelesai. Berikutnya: npm run db:reset');
} finally {
  await conn.end();
}
