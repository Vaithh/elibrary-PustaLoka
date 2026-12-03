import { z, ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

// Pesan galat bawaan Zod dalam Bahasa Indonesia.
z.config(z.locales.id());

/**
 * validate({ params, query, body }) -> hasil parse tersedia di req.valid.{params,query,body}.
 * (Express 5 membuat req.query read-only, jadi hasil tidak ditimpa ke req.)
 */
export const validate = (schemas) => (req, _res, next) => {
  try {
    req.valid = {};
    for (const key of ['params', 'query', 'body']) {
      if (schemas[key]) req.valid[key] = schemas[key].parse(req[key] ?? {});
    }
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return next(
        new AppError(
          400,
          'Data yang dikirim tidak valid.',
          err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
        )
      );
    }
    next(err);
  }
};
