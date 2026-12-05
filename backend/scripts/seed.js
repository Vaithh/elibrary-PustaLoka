import './use-migrator.js'; // TRUNCATE butuh hak DROP: pakai DB_MIGRATE_USER bila diisi
import bcrypt from 'bcryptjs';
import { pool, withTransaction } from '../src/config/db.js';
import { env } from '../src/config/env.js';

if (env.isProd) {
  console.error('Seed berisi akun demo dengan kata sandi lemah; ditolak pada production.');
  process.exit(1);
}

const categories = [
  [1, 'Sastra & Fiksi'],
  [2, 'Sains & Pengetahuan Umum'],
  [3, 'Sejarah'],
  [4, 'Bisnis & Produktivitas'],
  [5, 'Pendidikan & Inspirasi'],
  [6, 'Religi'],
  [7, 'Filsafat & Psikologi'],
];

// Kata sandi sama dengan dummyUsers.js di frontend. HANYA untuk pengembangan.
const users = [
  [1, 'Admin Perpustakaan', 'admin@elibrary.com', 'admin123', 'admin'],
  [2, 'Budi Santoso', 'budi@mail.com', 'budi123', 'member'],
  [3, 'Siti Nurhaliza', 'siti@mail.com', 'siti123', 'member'],
  [4, 'Ahmad Rizky', 'ahmad@mail.com', 'ahmad123', 'member'],
];

// [id, title, author, publisher, year, isbn, categoryId, stock, description]
const books = [
  [1, 'Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, '978-979-3062-79-2', 1, 5, 'Kisah perjuangan sepuluh anak di Belitung dalam menggapai mimpi dan menempuh pendidikan di tengah keterbatasan sarana sekolah.'],
  [2, 'Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, '978-979-97312-3-4', 1, 4, 'Roman sejarah yang mengisahkan pergulatan pemikiran Minke sebagai pribumi terpelajar pada masa kolonial Hindia Belanda.'],
  [3, 'Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2009, '978-979-22-4861-6', 5, 6, 'Catatan perjalanan enam santri di Pondok Madani yang dipersatukan oleh tekad kuat dan semboyan Man Jadda Wajada.'],
  [4, 'Perahu Kertas', 'Dee Lestari', 'Bentang Pustaka & Truedee Books', 2009, '978-979-1227-78-0', 1, 3, 'Kisah tentang impian, persahabatan, dan rasa cinta yang mengalir bagai perahu kertas antara Kugy dan Keenan.'],
  [5, 'Ayat-Ayat Cinta', 'Habiburrahman El Shirazy', 'Republika', 2004, '978-979-3210-45-2', 6, 7, 'Kisah perjalanan spiritual dan romantisme Fahri Nurhsan saat menuntut ilmu pascasarjana di Universitas Al-Azhar, Kairo.'],
  [6, 'Tenggelamnya Kapal Van Der Wijck', 'Hamka', 'Bulan Bintang', 1938, '978-979-418-055-6', 1, 2, 'Tragedi cinta antara Zainuddin dan Hayati yang terhalang oleh perbedaan latar belakang adat Minangkabau yang kaku.'],
  [7, 'Sang Pemimpi', 'Andrea Hirata', 'Bentang Pustaka', 2006, '978-979-3062-92-1', 5, 4, 'Lanjutan perjalanan Ikal bersama Arai dan Jimbron yang merajut impian bersekolah di Paris meski hidup sederhana.'],
  [8, 'Edensor', 'Andrea Hirata', 'Bentang Pustaka', 2007, '978-979-1227-02-5', 1, 3, 'Petualangan Ikal dan Arai menjelajahi benua Eropa serta Afrika demi memperjuangkan pendidikan dan pencarian cinta sejati.'],
  [9, 'Filosofi Teras', 'Henry Manampiring', 'Kompas', 2018, '978-602-412-518-9', 7, 8, 'Panduan praktis filsafat Stoa kuno untuk membantu generasi masa kini mengatasi kecemasan dan mengendalikan emosi negatif.'],
  [10, 'Atomic Habits (terjemahan)', 'James Clear', 'Gramedia Pustaka Utama', 2019, '978-602-06-3317-6', 4, 6, 'Metode teruji membangun kebiasaan baik dan menghilangkan kebiasaan buruk melalui perubahan kecil yang berdampak eksponensial.'],
  [11, 'Sapiens: Riwayat Singkat Umat Manusia (terjemahan)', 'Yuval Noah Harari', 'KPG (Kepustakaan Populer Gramedia)', 2017, '978-602-424-416-3', 2, 5, 'Penjelajahan mendalam tentang evolusi biologis dan perkembangan kebudayaan Homo sapiens dari zaman batu hingga era modern.'],
  [12, 'Sejarah Indonesia Modern 1200–2008', 'M.C. Ricklefs', 'Serambi Ilmu Semesta', 2008, '978-979-024-115-2', 3, 3, 'Rangkuman komprehensif perjalanan panjang sejarah kepulauan nusantara mulai masuknya Islam hingga masa reformasi modern.'],
];

// [userId, bookId, hari-sejak-pinjam, hari-sejak-kembali | null]  (masa pinjam selalu 7 hari)
const loans = [
  [2, 1, 10, 4],
  [2, 9, 6, null],   // dipinjam (jatuh tempo besok)
  [3, 2, 13, null],  // terlambat
  [3, 4, 3, null],   // dipinjam
  [4, 10, 16, 9],
  [4, 11, 12, null], // terlambat
  [2, 3, 2, null],   // dipinjam
];

const DAY = 86_400_000;
const ago = (days) => new Date(Date.now() - days * DAY);

await withTransaction(async (conn) => {
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of ['borrowings', 'books', 'categories', 'users']) await conn.query(`TRUNCATE TABLE ${t}`);
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  await conn.query('INSERT INTO categories (id, name) VALUES ?', [categories]);

  const userRows = [];
  for (const [id, name, email, pw, role] of users) {
    userRows.push([id, name, email, await bcrypt.hash(pw, env.BCRYPT_ROUNDS), role]);
  }
  await conn.query('INSERT INTO users (id, name, email, password_hash, role) VALUES ?', [userRows]);

  await conn.query(
    'INSERT INTO books (id, title, author, publisher, `year`, isbn, category_id, stock, description) VALUES ?',
    [books]
  );

  const loanRows = loans.map(([u, b, since, back]) => [
    u, b, ago(since), ago(since - 7), back == null ? null : ago(back),
  ]);
  await conn.query(
    'INSERT INTO borrowings (user_id, book_id, borrow_date, due_date, return_date) VALUES ?',
    [loanRows]
  );

  // Stok pada data dummy dianggap total koleksi; kurangi dengan pinjaman yang masih berjalan.
  await conn.query(`UPDATE books b SET stock = stock - (
    SELECT COUNT(*) FROM borrowings br WHERE br.book_id = b.id AND br.return_date IS NULL)`);
});

console.log(`Seed selesai: ${categories.length} kategori, ${users.length} pengguna, ${books.length} buku, ${loans.length} peminjaman.`);
console.log('Akun demo: admin@elibrary.com / admin123, budi@mail.com / budi123 (khusus development).');
await pool.end();
