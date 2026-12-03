import * as svc from '../services/borrowing.service.js';
import { paginationMeta } from '../validators/common.js';

export async function create(req, res) {
  const data = await svc.borrowBook(req.user.id, req.valid.body.bookId);
  res.status(201).json({ data });
}

async function respondList(res, args) {
  const { rows, total, summary } = await svc.listBorrowings(args);
  res.json({ data: rows, meta: { ...paginationMeta(total, args.page, args.limit), summary } });
}

export const listMine = (req, res) =>
  respondList(res, { ...req.valid.query, userId: req.user.id });

export const listAll = (req, res) => respondList(res, req.valid.query);

export async function giveBack(req, res) {
  const data = await svc.returnBorrowing(req.valid.params.id, req.user);
  res.json({ data });
}

export async function stats(_req, res) {
  res.json({ data: await svc.getAdminStats() });
}

