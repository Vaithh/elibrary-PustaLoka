import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as auth from '../controllers/auth.controller.js';
import * as categories from '../controllers/category.controller.js';
import * as books from '../controllers/book.controller.js';
import * as borrowings from '../controllers/borrowing.controller.js';
import { loginBody, registerBody } from '../validators/auth.js';
import { bookBody, categoryBody, listBooksQuery } from '../validators/catalog.js';
import { createBorrowingBody, listBorrowingsQuery } from '../validators/borrowing.js';
import { idParam } from '../validators/common.js';

const router = Router();
const admin = [authenticate, requireRole('admin')];

// Pembatas ketat untuk endpoint yang rawan brute-force.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
});

router.get('/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Auth
router.post('/auth/register', authLimiter, validate({ body: registerBody }), auth.register);
router.post('/auth/login', authLimiter, validate({ body: loginBody }), auth.login);
router.get('/auth/me', authenticate, auth.me);

// Kategori
router.get('/categories', categories.list);
router.post('/categories', ...admin, validate({ body: categoryBody }), categories.create);
router.put('/categories/:id', ...admin, validate({ params: idParam, body: categoryBody }), categories.update);
router.delete('/categories/:id', ...admin, validate({ params: idParam }), categories.remove);

// Buku
router.get('/books', validate({ query: listBooksQuery }), books.list);
router.get('/books/:id', validate({ params: idParam }), books.getOne);
router.post('/books', ...admin, validate({ body: bookBody }), books.create);
router.put('/books/:id', ...admin, validate({ params: idParam, body: bookBody }), books.update);
router.delete('/books/:id', ...admin, validate({ params: idParam }), books.remove);

// Peminjaman
router.post('/borrowings', authenticate, requireRole('member'), validate({ body: createBorrowingBody }), borrowings.create);
router.get('/borrowings/me', authenticate, validate({ query: listBorrowingsQuery }), borrowings.listMine);
router.get('/borrowings', ...admin, validate({ query: listBorrowingsQuery }), borrowings.listAll);
router.patch('/borrowings/:id/request-return', authenticate, requireRole('member'), validate({ params: idParam }), borrowings.requestReturn);
router.patch('/borrowings/:id/return', ...admin, validate({ params: idParam }), borrowings.giveBack);
router.patch('/borrowings/:id/reject-return', ...admin, validate({ params: idParam }), borrowings.rejectReturn);

// Dasbor admin
router.get('/admin/stats', ...admin, borrowings.stats);

export default router;