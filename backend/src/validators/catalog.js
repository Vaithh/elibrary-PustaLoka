import { z } from 'zod';
import { optionalId, pagination, searchText } from './common.js';

export const listBooksQuery = z.object({
  search: searchText,
  category: optionalId,
  sort: z.enum(['newest', 'oldest', 'title', 'year']).default('newest'),
  ...pagination,
});

export const bookBody = z.object({
  title: z.string().trim().min(1, 'Judul wajib diisi.').max(255),
  author: z.string().trim().min(1, 'Penulis wajib diisi.').max(150),
  publisher: z.string().trim().min(1, 'Penerbit wajib diisi.').max(150),
  year: z.coerce
    .number()
    .int()
    .min(1000, 'Tahun terbit tidak valid.')
    .max(new Date().getFullYear() + 1, 'Tahun terbit tidak valid.'),
  isbn: z
    .string()
    .trim()
    .min(10, 'ISBN minimal 10 karakter.')
    .max(20)
    .regex(/^[0-9Xx-]+$/, 'ISBN hanya boleh berisi angka, X, dan tanda hubung.'),
  categoryId: z.coerce.number().int().positive('Kategori wajib dipilih.'),
  stock: z.coerce.number().int().min(0, 'Stok tidak boleh negatif.').max(100000),
  description: z.string().trim().max(5000).optional().default(''),
  // Tautan sumber bacaan; hanya http/https agar tidak bisa diisi javascript: dsb.
  sourceUrl: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? null : v),
    z
      .string()
      .trim()
      .max(500)
      .regex(/^https?:\/\//i, 'Tautan harus diawali http:// atau https://')
      .nullable()
      .optional()
      .default(null)
  ),
});

export const categoryBody = z.object({
  name: z.string().trim().min(2, 'Nama kategori minimal 2 karakter.').max(100),
});
