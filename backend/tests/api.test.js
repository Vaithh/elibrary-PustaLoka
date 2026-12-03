// Tes integrasi: berjalan terhadap database sungguhan.
// PERINGATAN: tes ini menulis data. Jalankan pada database khusus, mis.:
//   DB_NAME=PustaLoka_test npm run db:reset && DB_NAME=PustaLoka_test npm test
import './setup.js'; // harus pertama: mengatur NODE_ENV sebelum app dimuat
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { pool } from '../src/config/db.js';

let server;
let base;
const run = Date.now();

before(async () => {
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

async function api(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

const login = async (email, password) => (await api('POST', '/auth/login', { body: { email, password } })).json.data.token;
const newMember = async (tag) => {
  const email = `t${run}${tag}@mail.com`;
  const r = await api('POST', '/auth/register', { body: { name: `Tester ${tag}`, email, password: 'rahasia123' } });
  assert.equal(r.status, 201);
  return { token: r.json.data.token, id: r.json.data.user.id };
};
const bookPayload = (over = {}) => ({
  title: 'Buku Uji', author: 'Penulis Uji', publisher: 'Penerbit Uji', year: 2020,
  isbn: `978-${run}${Math.floor(Math.random() * 1e4)}`.slice(0, 20), categoryId: 1, stock: 3, description: 'x', ...over,
});

test('health & 404', async () => {
  assert.equal((await api('GET', '/health')).status, 200);
  assert.equal((await api('GET', '/tidak-ada')).status, 404);
});

test('auth: login, salah sandi, validasi, duplikat', async () => {
  const ok = await api('POST', '/auth/login', { body: { email: 'ADMIN@PustaLoka.com', password: 'admin123' } });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.data.user.role, 'admin');
  assert.equal(ok.json.data.user.password_hash, undefined);

  assert.equal((await api('POST', '/auth/login', { body: { email: 'admin@PustaLoka.com', password: 'salah' } })).status, 401);
  assert.equal((await api('POST', '/auth/login', { body: { email: 'nobody@x.com', password: 'salah' } })).status, 401);

  const bad = await api('POST', '/auth/register', { body: { name: 'A', email: 'bukan-email', password: '123' } });
  assert.equal(bad.status, 400);
  assert.ok(bad.json.errors.length >= 3);

  const u = await newMember('dup');
  const dup = await api('POST', '/auth/register', { body: { name: 'Tester dup', email: `t${run}dup@mail.com`, password: 'rahasia123' } });
  assert.equal(dup.status, 409);

  assert.equal((await api('GET', '/auth/me')).status, 401);
  assert.equal((await api('GET', '/auth/me', { token: 'sampah' })).status, 401);
  assert.equal((await api('GET', '/auth/me', { token: u.token })).json.data.role, 'member');
});

test('register tidak bisa membuat admin (mass assignment)', async () => {
  const r = await api('POST', '/auth/register', { body: { name: 'Sneaky', email: `t${run}sneaky@mail.com`, password: 'rahasia123', role: 'admin' } });
  assert.equal(r.status, 201);
  assert.equal(r.json.data.user.role, 'member');
});

test('katalog: filter, cari, wildcard, paginasi, detail', async () => {
  const all = await api('GET', '/books?limit=100');
  assert.equal(all.status, 200);
  assert.ok(all.json.meta.total >= 12);

  const andrea = await api('GET', '/books?search=andrea');
  assert.equal(andrea.json.data.length, 3);
  assert.equal((await api('GET', '/books?search=%25')).json.data.length, 0); // "%" bukan wildcard
  assert.equal((await api('GET', '/books?search=&category=')).status, 200); // string kosong dari UI

  const cat1 = await api('GET', '/books?category=1&limit=100');
  assert.ok(cat1.json.data.every((b) => b.categoryId === 1));

  const p = await api('GET', '/books?limit=5&page=2&sort=title');
  assert.equal(p.json.data.length, 5);
  assert.equal(p.json.meta.page, 2);

  assert.equal((await api('GET', '/books?limit=9999')).status, 400);
  const one = await api('GET', '/books/1');
  assert.equal(one.json.data.title, 'Laskar Pelangi');
  assert.equal(typeof one.json.data.year, 'number');
  assert.equal((await api('GET', '/books/999999')).status, 404);
  assert.equal((await api('GET', '/books/abc')).status, 400);

  const cats = await api('GET', '/categories');
  assert.equal(cats.json.data.length, 7);
  assert.equal(typeof cats.json.data[0].bookCount, 'number');
});

test('CRUD buku: otorisasi, validasi, duplikat ISBN', async () => {
  const admin = await login('admin@PustaLoka.com', 'admin123');
  const member = (await newMember('crud')).token;
  const payload = bookPayload();

  assert.equal((await api('POST', '/books', { body: payload })).status, 401);
  assert.equal((await api('POST', '/books', { token: member, body: payload })).status, 403);
  assert.equal((await api('POST', '/books', { token: admin, body: { ...payload, stock: -1, year: 5 } })).status, 400);
  assert.equal((await api('POST', '/books', { token: admin, body: { ...payload, categoryId: 999 } })).status, 400);

  const created = await api('POST', '/books', { token: admin, body: payload });
  assert.equal(created.status, 201);
  const id = created.json.data.id;

  assert.equal((await api('POST', '/books', { token: admin, body: payload })).status, 409);

  const upd = await api('PUT', `/books/${id}`, { token: admin, body: { ...payload, title: 'Judul Baru', stock: '7' } });
  assert.equal(upd.status, 200);
  assert.equal(upd.json.data.title, 'Judul Baru');
  assert.equal(upd.json.data.stock, 7);
  assert.equal((await api('PUT', '/books/999999', { token: admin, body: payload })).status, 404);

  assert.equal((await api('DELETE', `/books/${id}`, { token: member })).status, 403);
  assert.equal((await api('DELETE', `/books/${id}`, { token: admin })).status, 204);
  assert.equal((await api('DELETE', `/books/${id}`, { token: admin })).status, 404);
});

test('peminjaman: pinjam, stok berkurang, duplikat, kembalikan, otorisasi', async () => {
  const admin = await login('admin@PustaLoka.com', 'admin123');
  const a = await newMember('loanA');
  const b = await newMember('loanB');
  const book = (await api('POST', '/books', { token: admin, body: bookPayload({ stock: 2 }) })).json.data;

  assert.equal((await api('POST', '/borrowings', { body: { bookId: book.id } })).status, 401);
  assert.equal((await api('POST', '/borrowings', { token: admin, body: { bookId: book.id } })).status, 403);
  assert.equal((await api('POST', '/borrowings', { token: a.token, body: { bookId: 999999 } })).status, 404);

  const loan = await api('POST', '/borrowings', { token: a.token, body: { bookId: book.id } });
  assert.equal(loan.status, 201);
  assert.equal(loan.json.data.status, 'dipinjam');
  assert.equal(loan.json.data.bookTitle, book.title);
  const days = (new Date(loan.json.data.dueDate) - new Date(loan.json.data.borrowDate)) / 864e5;
  assert.equal(Math.round(days), 7);
  assert.equal((await api('GET', `/books/${book.id}`)).json.data.stock, 1);

  assert.equal((await api('POST', '/borrowings', { token: a.token, body: { bookId: book.id } })).status, 409);

  // anggota lain tidak boleh mengembalikan milik orang lain
  assert.equal((await api('PATCH', `/borrowings/${loan.json.data.id}/return`, { token: b.token })).status, 403);
  assert.equal((await api('PATCH', '/borrowings/999999/return', { token: a.token })).status, 404);

  const ret = await api('PATCH', `/borrowings/${loan.json.data.id}/return`, { token: a.token });
  assert.equal(ret.status, 200);
  assert.equal(ret.json.data.status, 'dikembalikan');
  assert.ok(ret.json.data.returnDate);
  assert.equal((await api('GET', `/books/${book.id}`)).json.data.stock, 2);
  assert.equal((await api('PATCH', `/borrowings/${loan.json.data.id}/return`, { token: a.token })).status, 409);

  // boleh pinjam lagi setelah dikembalikan (unique index hanya untuk pinjaman aktif)
  assert.equal((await api('POST', '/borrowings', { token: a.token, body: { bookId: book.id } })).status, 201);

  // buku dengan riwayat tidak bisa dihapus
  assert.equal((await api('DELETE', `/books/${book.id}`, { token: admin })).status, 409);
});

test('riwayat anggota: hanya miliknya, filter status, ringkasan', async () => {
  const siti = await login('siti@mail.com', 'siti123');
  const all = await api('GET', '/borrowings/me', { token: siti });
  assert.equal(all.status, 200);
  assert.ok(all.json.data.every((r) => r.userName === 'Siti Nurhaliza'));
  assert.equal(all.json.meta.summary.terlambat, 1);
  assert.equal(all.json.meta.summary.dipinjam, 1);

  const late = await api('GET', '/borrowings/me?status=terlambat', { token: siti });
  assert.equal(late.json.data.length, 1);
  assert.equal(late.json.data[0].status, 'terlambat');
  assert.equal((await api('GET', '/borrowings/me?status=semua', { token: siti })).status, 200);
  assert.equal((await api('GET', '/borrowings/me?status=ngawur', { token: siti })).status, 400);

  // anggota terlambat tidak boleh meminjam lagi
  const blocked = await api('POST', '/borrowings', { token: siti, body: { bookId: 5 } });
  assert.equal(blocked.status, 409);
});

test('batas pinjaman aktif', async () => {
  const admin = await login('admin@PustaLoka.com', 'admin123');
  const m = await newMember('limit');
  const ids = [];
  for (let i = 0; i < 4; i++) ids.push((await api('POST', '/books', { token: admin, body: bookPayload({ stock: 5 }) })).json.data.id);
  for (let i = 0; i < 3; i++) assert.equal((await api('POST', '/borrowings', { token: m.token, body: { bookId: ids[i] } })).status, 201);
  const over = await api('POST', '/borrowings', { token: m.token, body: { bookId: ids[3] } });
  assert.equal(over.status, 409);
  assert.match(over.json.message, /Batas peminjaman/);
});

test('konkurensi: stok 1, 6 anggota serentak -> tepat 1 berhasil', async () => {
  const admin = await login('admin@PustaLoka.com', 'admin123');
  const book = (await api('POST', '/books', { token: admin, body: bookPayload({ stock: 1 }) })).json.data;
  const members = await Promise.all([1, 2, 3, 4, 5, 6].map((i) => newMember(`race${i}`)));

  const results = await Promise.all(
    members.map((m) => api('POST', '/borrowings', { token: m.token, body: { bookId: book.id } }))
  );
  const codes = results.map((r) => r.status).sort();
  assert.deepEqual(codes, [201, 409, 409, 409, 409, 409]);
  assert.equal((await api('GET', `/books/${book.id}`)).json.data.stock, 0);
});

test('konkurensi: satu anggota, permintaan ganda untuk buku sama -> 1 berhasil', async () => {
  const admin = await login('admin@PustaLoka.com', 'admin123');
  const book = (await api('POST', '/books', { token: admin, body: bookPayload({ stock: 5 }) })).json.data;
  const m = await newMember('dbl');
  const rs = await Promise.all([1, 2, 3, 4].map(() => api('POST', '/borrowings', { token: m.token, body: { bookId: book.id } })));
  assert.equal(rs.filter((r) => r.status === 201).length, 1);
  assert.equal((await api('GET', `/books/${book.id}`)).json.data.stock, 4);
});

test('admin: daftar peminjaman, statistik, kategori CRUD', async () => {
  const admin = await login('admin@PustaLoka.com', 'admin123');
  const member = (await newMember('adm')).token;

  assert.equal((await api('GET', '/borrowings', { token: member })).status, 403);
  assert.equal((await api('GET', '/admin/stats', { token: member })).status, 403);

  const list = await api('GET', '/borrowings?status=terlambat', { token: admin });
  assert.equal(list.status, 200);
  assert.ok(list.json.data.length >= 2);
  assert.ok(list.json.data.every((r) => r.status === 'terlambat'));
  const { summary } = list.json.meta;
  assert.equal(summary.total, summary.dipinjam + summary.terlambat + summary.dikembalikan);

  // admin konfirmasi pengembalian buku terlambat milik orang lain
  const lateLoan = list.json.data[0];
  const ret = await api('PATCH', `/borrowings/${lateLoan.id}/return`, { token: admin });
  assert.equal(ret.status, 200);
  assert.equal(ret.json.data.status, 'dikembalikan');

  const st = await api('GET', '/admin/stats', { token: admin });
  assert.equal(st.status, 200);
  assert.ok(st.json.data.totalBooks >= 12);
  assert.equal(st.json.data.recentBorrowings.length, 5);

  const c = await api('POST', '/categories', { token: admin, body: { name: `Kategori ${run}` } });
  assert.equal(c.status, 201);
  assert.equal((await api('POST', '/categories', { token: admin, body: { name: `Kategori ${run}` } })).status, 409);
  assert.equal((await api('PUT', `/categories/${c.json.data.id}`, { token: admin, body: { name: `Kategori ${run} b` } })).status, 200);
  assert.equal((await api('DELETE', '/categories/1', { token: admin })).status, 409); // masih punya buku
  assert.equal((await api('DELETE', `/categories/${c.json.data.id}`, { token: admin })).status, 204);
});

test('JSON rusak -> 400, bukan 500', async () => {
  const res = await fetch(base + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{rusak' });
  assert.equal(res.status, 400);
});
