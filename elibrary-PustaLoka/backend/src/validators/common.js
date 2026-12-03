import { z } from 'zod';

// Query string kosong ("?category=") dianggap tidak diisi.
const emptyToUndef = (v) => (v === '' ? undefined : v);

export const idParam = z.object({ id: z.coerce.number().int().positive() });

export const optionalId = z.preprocess(
  emptyToUndef,
  z.coerce.number().int().positive().optional()
);

export const pagination = {
  page: z.preprocess(emptyToUndef, z.coerce.number().int().min(1).default(1)),
  limit: z.preprocess(emptyToUndef, z.coerce.number().int().min(1).max(100).default(20)),
};

export const searchText = z.preprocess(emptyToUndef, z.string().trim().max(100).optional());

export const paginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});
