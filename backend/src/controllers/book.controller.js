import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { likeContains } from '../utils/like.js';
import { paginationMeta } from '../validators/common.js';

const SELECT = `SELECT b.id, b.title, b.author, b.publisher, b.year, b.isbn,
    b.category_id AS categoryId, c.name AS categoryName, b.stock, b.description, b.source_url AS sourceUrl,
    b.created_at AS createdAt, b.updated_at AS updatedAt
  FROM books b JOIN categories c ON c.id = b.category_id`;

const SORT = {
  newest: 'b.id DESC',
  oldest: 'b.id ASC',
  title: 'b.title ASC, b.id ASC',
  year: 'b.year DESC, b.id DESC',
};

const dupIsbn = () => new AppError(409, 'ISBN sudah terdaftar pada buku lain.');
const badCategory = () => new AppError(400, 'Kategori tidak ditemukan.');

async function findOne(id) {
  const [rows] = await pool.query(`${SELECT} WHERE b.id = ?`, [id]);
  return rows[0] ?? null;
}

const mapDbError = (err) => {
  if (err.code === 'ER_DUP_ENTRY') return dupIsbn();
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return badCategory();
  return err;
};

export async function list(req, res) {
  const { search, category, sort, page, limit } = req.valid.query;

  const where = [];
  const params = [];
  if (search) {
    where.push('(b.title LIKE ? OR b.author LIKE ?)');
    params.push(likeContains(search), likeContains(search));
  }
  if (category) {
    where.push('b.category_id = ?');
    params.push(category);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM books b ${clause}`, params);
  const [rows] = await pool.query(
    `${SELECT} ${clause} ORDER BY ${SORT[sort]} LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );

  res.json({ data: rows, meta: paginationMeta(total, page, limit) });
}

export async function getOne(req, res) {
  const book = await findOne(req.valid.params.id);
  if (!book) throw new AppError(404, 'Buku tidak ditemukan.');
  res.json({ data: book });
}

export async function create(req, res) {
  const b = req.valid.body;
  try {
    const [r] = await pool.query(
      `INSERT INTO books (title, author, publisher, \`year\`, isbn, category_id, stock, description, source_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.title, b.author, b.publisher, b.year, b.isbn, b.categoryId, b.stock, b.description, b.sourceUrl]
    );
    res.status(201).json({ data: await findOne(r.insertId) });
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function update(req, res) {
  const { id } = req.valid.params;
  const b = req.valid.body;
  try {
    const [r] = await pool.query(
      `UPDATE books SET title = ?, author = ?, publisher = ?, \`year\` = ?, isbn = ?,
              category_id = ?, stock = ?, description = ?, source_url = ? WHERE id = ?`,
      [b.title, b.author, b.publisher, b.year, b.isbn, b.categoryId, b.stock, b.description, b.sourceUrl, id]
    );
    if (r.affectedRows === 0) throw new AppError(404, 'Buku tidak ditemukan.');
  } catch (err) {
    throw mapDbError(err);
  }
  res.json({ data: await findOne(id) });
}

export async function remove(req, res) {
  try {
    const [r] = await pool.query('DELETE FROM books WHERE id = ?', [req.valid.params.id]);
    if (r.affectedRows === 0) throw new AppError(404, 'Buku tidak ditemukan.');
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2')
      throw new AppError(409, 'Buku tidak dapat dihapus karena memiliki riwayat peminjaman.');
    throw err;
  }
  res.status(204).end();
}
