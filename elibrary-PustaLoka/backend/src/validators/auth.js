import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Format email tidak valid.').max(150);

export const registerBody = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100),
  email,
  // Disamakan dengan form Daftar (minimal 6). bcrypt hanya memproses 72 byte pertama.
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.').max(72, 'Kata sandi maksimal 72 karakter.'),
});

export const loginBody = z.object({
  email,
  password: z.string().min(1, 'Kata sandi wajib diisi.').max(72),
});
