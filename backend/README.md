# ELibrary — Backend

REST API untuk ELibrary. **Express 5 · MySQL (mysql2) · JWT · bcrypt · Zod**.

## Menjalankan

```bash
cd backend
npm install
cp .env.example .env          # lalu isi DB_* dan JWT_SECRET (min. 32 karakter)
npm run db:reset              # buat database + skema + data contoh (HANYA development)
npm run dev                   # http://localhost:5000
```

Perintah lain: `npm run db:migrate` (buat skema, aman diulang) · `npm run db:seed` · `npm start` (production).

Akun contoh setelah seed: `admin@PustaLoka.com / admin123`, `budi@mail.com / budi123`, `siti@mail.com / siti123`, `ahmad@mail.com / ahmad123`.
Seed dan `--fresh` otomatis menolak berjalan jika `NODE_ENV=production`.

### Tes

Tes menulis data ke database, jadi pakai database terpisah:

```bash
DB_NAME=PustaLoka_test npm run db:reset
DB_NAME=PustaLoka_test npm test
```
(Windows PowerShell: `$env:DB_NAME="PustaLoka_test"; npm run db:reset; npm test`.) Reset ulang sebelum mengulang tes.

## Format respons

- Sukses: `{ "data": ... }`; daftar: `{ "data": [...], "meta": { total, page, limit, totalPages } }`
- Hapus sukses: `204 No Content`
- Galat: `{ "message": "...", "errors": [{ "field", "message" }] }` (`errors` hanya untuk validasi 400)
- Autentikasi: header `Authorization: Bearer <token>`

## Endpoint

| Method | Path | Akses | Keterangan |
|---|---|---|---|
| POST | `/api/auth/register` | publik | `{name,email,password}` → `{token,user}`. Role selalu `member` |
| POST | `/api/auth/login` | publik | `{email,password}` → `{token,user}` |
| GET | `/api/auth/me` | login | Data pengguna dari token |
| GET | `/api/categories` | publik | Daftar + `bookCount` |
| POST/PUT/DELETE | `/api/categories[/:id]` | admin | Hapus ditolak (409) bila masih ada buku |
| GET | `/api/books` | publik | Query: `search` (judul/penulis), `category`, `sort` (`newest`\|`oldest`\|`title`\|`year`), `page`, `limit` (default 20, maks 100) |
| GET | `/api/books/:id` | publik | Detail buku |
| POST/PUT/DELETE | `/api/books[/:id]` | admin | Hapus ditolak (409) bila punya riwayat peminjaman; ISBN duplikat → 409 |
| POST | `/api/borrowings` | member | `{bookId}` → peminjaman baru (jatuh tempo `LOAN_DAYS` hari) |
| GET | `/api/borrowings/me` | login | Riwayat sendiri. Query: `status` (`dipinjam`\|`dikembalikan`\|`terlambat`), `page`, `limit` |
| GET | `/api/borrowings` | admin | Semua peminjaman, query sama. `meta.summary` = `{total,dipinjam,terlambat,dikembalikan}` |
| PATCH | `/api/borrowings/:id/return` | pemilik / admin | Kembalikan buku (stok +1) |
| GET | `/api/admin/stats` | admin | `totalBooks,totalCategories,totalMembers,activeBorrowings,lateBorrowings,recentBorrowings` |
| GET | `/api/health` | publik | Cek server + database |

Bentuk objek sama dengan data dummy frontend: buku `{id,title,author,publisher,year,isbn,categoryId,categoryName,stock,description}`; peminjaman `{id,userId,userName,bookId,bookTitle,borrowDate,dueDate,returnDate,status}`.

## Aturan bisnis

- **Status** `dipinjam/terlambat/dikembalikan` dihitung dari tanggal (tidak disimpan), jadi `terlambat` selalu akurat tanpa cron.
- **Stok** = eksemplar yang tersedia. Pinjam −1, kembali +1, dalam transaksi dengan row lock (aman dari race condition; diuji dengan permintaan serentak).
- Satu anggota tidak bisa meminjam buku yang sama dua kali sekaligus (unique index pada pinjaman aktif).
- Batas pinjaman aktif `MAX_ACTIVE_LOANS` (default 3). Anggota dengan buku terlambat tidak bisa meminjam lagi (`BLOCK_IF_OVERDUE`).
- Admin tidak bisa meminjam (403). Anggota hanya bisa mengembalikan miliknya.

## Keamanan

bcrypt (`BCRYPT_ROUNDS`), JWT HS256 dengan algoritma dikunci, role dibaca ulang dari DB di setiap request, query terparameter (tanpa string concat), wildcard `LIKE` di-escape, Helmet, CORS whitelist (`CORS_ORIGIN`), rate limit (login/daftar: 20 per 15 menit per IP), batas body 100 KB, respons login seragam + waktu konstan untuk email tak dikenal, detail galat internal tidak bocor di production. Di belakang reverse proxy (Nginx dsb.) set `TRUST_PROXY=1`.

## Struktur

```
src/
  config/       env (divalidasi saat start), pool MySQL + helper transaksi
  middleware/   auth, validate (Zod), errorHandler
  validators/   skema Zod per modul
  controllers/  auth, book, category, borrowing
  services/     borrowing.service.js (logika transaksi peminjaman)
  routes/       definisi route
sql/schema.sql  skema
scripts/        migrate.js, seed.js
tests/          tes integrasi (node:test)
```
