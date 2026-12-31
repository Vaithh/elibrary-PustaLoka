import { pool, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// Status diturunkan dari tanggal, bukan disimpan (lihat sql/schema.sql).
const STATUS_SQL = `CASE
  WHEN br.return_date IS NOT NULL THEN 'dikembalikan'
  WHEN br.return_requested_at IS NOT NULL THEN 'menunggu_konfirmasi'
  WHEN br.due_date < UTC_TIMESTAMP() THEN 'terlambat'
  ELSE 'dipinjam' END`;

const STATUS_FILTER = {
  dikembalikan: 'br.return_date IS NOT NULL',
  menunggu_konfirmasi: 'br.return_date IS NULL AND br.return_requested_at IS NOT NULL',
  dipinjam: 'br.return_date IS NULL AND br.return_requested_at IS NULL AND br.due_date >= UTC_TIMESTAMP()',
  terlambat: 'br.return_date IS NULL AND br.return_requested_at IS NULL AND br.due_date < UTC_TIMESTAMP()',
};

const SELECT = `
  SELECT br.id, br.user_id AS userId, u.name AS userName,
         br.book_id AS bookId, b.title AS bookTitle,
         br.borrow_date AS borrowDate, br.due_date AS dueDate,
         br.return_requested_at AS returnRequestedAt, br.return_date AS returnDate,
         ${STATUS_SQL} AS status
  FROM borrowings br
  JOIN users u ON u.id = br.user_id
  JOIN books b ON b.id = br.book_id`;

export async function getBorrowingById(id, db = pool) {
  const [rows] = await db.query(`${SELECT} WHERE br.id = ?`, [id]);
  return rows[0] ?? null;
}

/**
 * Daftar peminjaman (semua, atau milik satu anggota jika userId diberikan).
 * `summary` selalu menghitung seluruh data (tanpa filter status) agar kartu ringkasan di UI stabil.
 */
export async function listBorrowings({ userId, status, page, limit }) {
  const scope = userId ? 'WHERE br.user_id = ?' : '';
  const scopeParams = userId ? [userId] : [];

  const [[s]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(br.return_date IS NOT NULL), 0) AS dikembalikan,
            COALESCE(SUM(br.return_date IS NULL AND br.return_requested_at IS NOT NULL), 0) AS menunggu_konfirmasi,
            COALESCE(SUM(br.return_date IS NULL AND br.return_requested_at IS NULL AND br.due_date >= UTC_TIMESTAMP()), 0) AS dipinjam,
            COALESCE(SUM(br.return_date IS NULL AND br.return_requested_at IS NULL AND br.due_date < UTC_TIMESTAMP()), 0) AS terlambat
     FROM borrowings br ${scope}`,
    scopeParams
  );
  const summary = {
    total: Number(s.total),
    dipinjam: Number(s.dipinjam),
    menunggu_konfirmasi: Number(s.menunggu_konfirmasi),
    terlambat: Number(s.terlambat),
    dikembalikan: Number(s.dikembalikan),
  };

  const where = [];
  if (userId) where.push('br.user_id = ?');
  if (status) where.push(STATUS_FILTER[status]);

  const [rows] = await pool.query(
    `${SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY br.borrow_date DESC, br.id DESC LIMIT ? OFFSET ?`,
    [...scopeParams, limit, (page - 1) * limit]
  );

  return { rows, total: status ? summary[status] : summary.total, summary };
}

/**
 * Pinjam buku. Seluruh pengecekan + perubahan stok berada dalam satu transaksi dengan row lock,
 * sehingga dua permintaan serentak tidak bisa membuat stok negatif atau melewati batas pinjaman.
 */
export async function borrowBook(userId, bookId) {
  const newId = await withTransaction(async (conn) => {
    // Kunci baris anggota -> permintaan serentak dari anggota yang sama berjalan berurutan.
    await conn.query('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);

    const [[book]] = await conn.query('SELECT id, stock FROM books WHERE id = ? FOR UPDATE', [
      bookId,
    ]);
    if (!book) throw new AppError(404, 'Buku tidak ditemukan.');
    if (book.stock < 1) throw new AppError(409, 'Stok buku habis.');

    const [[active]] = await conn.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(book_id = ?), 0) AS sameBook,
              COALESCE(SUM(due_date < UTC_TIMESTAMP()), 0) AS overdue
       FROM borrowings WHERE user_id = ? AND return_date IS NULL`,
      [bookId, userId]
    );
    if (Number(active.sameBook) > 0)
      throw new AppError(409, 'Anda sedang meminjam buku ini.');
    if (env.BLOCK_IF_OVERDUE && Number(active.overdue) > 0)
      throw new AppError(409, 'Kembalikan buku yang terlambat terlebih dahulu sebelum meminjam lagi.');
    if (Number(active.total) >= env.MAX_ACTIVE_LOANS)
      throw new AppError(409, `Batas peminjaman aktif (${env.MAX_ACTIVE_LOANS} buku) telah tercapai.`);

    const now = new Date();
    const due = new Date(now.getTime() + env.LOAN_DAYS * DAY_MS);

    const [res] = await conn.query(
      'INSERT INTO borrowings (user_id, book_id, borrow_date, due_date) VALUES (?, ?, ?, ?)',
      [userId, bookId, now, due]
    );
    await conn.query('UPDATE books SET stock = stock - 1 WHERE id = ?', [bookId]);
    return res.insertId;
  });

  return getBorrowingById(newId);
}

/** Anggota mengajukan pengembalian buku; stok belum bertambah sebelum di-ACC admin. */
export async function requestReturn(id, userId) {
  await withTransaction(async (conn) => {
    const [[row]] = await conn.query(
      'SELECT id, user_id, return_requested_at, return_date FROM borrowings WHERE id = ? FOR UPDATE',
      [id]
    );
    if (!row) throw new AppError(404, 'Data peminjaman tidak ditemukan.');
    if (row.user_id !== userId)
      throw new AppError(403, 'Anda tidak berhak mengubah peminjaman ini.');
    if (row.return_date) throw new AppError(409, 'Buku ini sudah dikembalikan.');
    if (row.return_requested_at)
      throw new AppError(409, 'Pengembalian buku ini sudah diajukan dan sedang menunggu konfirmasi admin.');

    await conn.query('UPDATE borrowings SET return_requested_at = ? WHERE id = ?', [new Date(), id]);
  });

  return getBorrowingById(id);
}

/** Admin mengonfirmasi (ACC) pengembalian buku -> return_date diisi dan stok +1. */
export async function returnBorrowing(id) {
  await withTransaction(async (conn) => {
    const [[row]] = await conn.query(
      'SELECT id, book_id, return_date FROM borrowings WHERE id = ? FOR UPDATE',
      [id]
    );
    if (!row) throw new AppError(404, 'Data peminjaman tidak ditemukan.');
    if (row.return_date) throw new AppError(409, 'Buku ini sudah dikembalikan.');

    await conn.query('UPDATE borrowings SET return_date = ? WHERE id = ?', [new Date(), id]);
    await conn.query('UPDATE books SET stock = stock + 1 WHERE id = ?', [row.book_id]);
  });

  return getBorrowingById(id);
}

/** Admin menolak pengajuan pengembalian -> status kembali ke dipinjam / terlambat. */
export async function rejectReturn(id) {
  await withTransaction(async (conn) => {
    const [[row]] = await conn.query(
      'SELECT id, return_requested_at, return_date FROM borrowings WHERE id = ? FOR UPDATE',
      [id]
    );
    if (!row) throw new AppError(404, 'Data peminjaman tidak ditemukan.');
    if (row.return_date) throw new AppError(409, 'Buku ini sudah dikembalikan.');
    if (!row.return_requested_at)
      throw new AppError(409, 'Peminjaman ini tidak sedang menunggu konfirmasi pengembalian.');

    await conn.query('UPDATE borrowings SET return_requested_at = NULL WHERE id = ?', [id]);
  });

  return getBorrowingById(id);
}

export async function getAdminStats() {
  const [[s]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM books) AS totalBooks,
      (SELECT COUNT(*) FROM categories) AS totalCategories,
      (SELECT COUNT(*) FROM users WHERE role = 'member') AS totalMembers,
      (SELECT COUNT(*) FROM borrowings WHERE return_date IS NULL AND return_requested_at IS NULL AND due_date >= UTC_TIMESTAMP()) AS activeBorrowings,
      (SELECT COUNT(*) FROM borrowings WHERE return_date IS NULL AND return_requested_at IS NOT NULL) AS pendingReturns,
      (SELECT COUNT(*) FROM borrowings WHERE return_date IS NULL AND return_requested_at IS NULL AND due_date < UTC_TIMESTAMP()) AS lateBorrowings`);
  const { rows } = await listBorrowings({ page: 1, limit: 5 });
  return { ...s, recentBorrowings: rows };
}