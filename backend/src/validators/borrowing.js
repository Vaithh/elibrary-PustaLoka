import { z } from 'zod';
import { pagination } from './common.js';

const status = z.preprocess(
  (v) => (v === '' || v === 'semua' ? undefined : v),
  z.enum(['dipinjam', 'menunggu_konfirmasi', 'dikembalikan', 'terlambat']).optional()
);

export const listBorrowingsQuery = z.object({ status, ...pagination });
export const createBorrowingBody = z.object({ bookId: z.coerce.number().int().positive() });