import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export const notFound = (req, _res, next) =>
  next(new AppError(404, `Endpoint ${req.method} ${req.path} tidak ditemukan.`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  let status = 500;
  let message = 'Terjadi kesalahan pada server.';
  let details;

  if (err instanceof AppError) {
    ({ statusCode: status, message, details } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Format JSON tidak valid.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Ukuran data terlalu besar.';
  } else if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'Data sudah ada (duplikat).';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    status = 400;
    message = 'Data referensi (mis. kategori) tidak ditemukan.';
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409;
    message = 'Data tidak dapat dihapus karena masih digunakan data lain.';
  }

  if (status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  }

  res.status(status).json({
    message,
    ...(details ? { errors: details } : {}),
    ...(!env.isProd && status >= 500 ? { debug: err.message } : {}),
  });
};
