import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/token.js';

/** Wajib login. Role diambil ulang dari DB agar perubahan/penghapusan akun langsung berlaku. */
export const authenticate = async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Autentikasi diperlukan.');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError(401, 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.');
  }

  const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [
    payload.sub,
  ]);
  if (!rows[0]) throw new AppError(401, 'Akun tidak ditemukan.');

  req.user = rows[0];
  next();
};

export const requireRole =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : next(new AppError(403, 'Anda tidak memiliki akses ke sumber daya ini.'));
