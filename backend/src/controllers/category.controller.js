import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

const SELECT = `SELECT c.id, c.name, COUNT(b.id) AS bookCount
  FROM categories c LEFT JOIN books b ON b.category_id = c.id`;

async function findOne(id) {
  const [rows] = await pool.query(`${SELECT} WHERE c.id = ? GROUP BY c.id`, [id]);
  return rows[0] ?? null;
}

export async function list(_req, res) {
  const [rows] = await pool.query(`${SELECT} GROUP BY c.id ORDER BY c.id`);
  res.json({ data: rows });
}

export async function create(req, res) {
  try {
    const [r] = await pool.query('INSERT INTO categories (name) VALUES (?)', [req.valid.body.name]);
    res.status(201).json({ data: await findOne(r.insertId) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new AppError(409, 'Nama kategori sudah digunakan.');
    throw err;
  }
}

export async function update(req, res) {
  const { id } = req.valid.params;
  try {
    const [r] = await pool.query('UPDATE categories SET name = ? WHERE id = ?', [
      req.valid.body.name,
      id,
    ]);
    if (r.affectedRows === 0) throw new AppError(404, 'Kategori tidak ditemukan.');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new AppError(409, 'Nama kategori sudah digunakan.');
    throw err;
  }
  res.json({ data: await findOne(id) });
}

export async function remove(req, res) {
  try {
    const [r] = await pool.query('DELETE FROM categories WHERE id = ?', [req.valid.params.id]);
    if (r.affectedRows === 0) throw new AppError(404, 'Kategori tidak ditemukan.');
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2')
      throw new AppError(409, 'Kategori tidak dapat dihapus karena masih memiliki buku.');
    throw err;
  }
  res.status(204).end();
}
