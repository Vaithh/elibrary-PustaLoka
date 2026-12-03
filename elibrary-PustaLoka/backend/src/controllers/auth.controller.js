import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/token.js';

// Hash palsu: login untuk email yang tidak ada tetap menghabiskan waktu bcrypt yang sama
// sehingga keberadaan akun tidak bisa ditebak dari waktu respons.
const DUMMY_HASH = bcrypt.hashSync('dummy-password', env.BCRYPT_ROUNDS);

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export async function register(req, res) {
  const { name, email, password } = req.valid.body;
  const hash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  let insertId;
  try {
    // Role SELALU member; admin dibuat lewat seed / langsung di database.
    [{ insertId }] = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'member')",
      [name, email, hash]
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new AppError(409, 'Email sudah terdaftar.');
    throw err;
  }

  const user = { id: insertId, name, email, role: 'member' };
  res.status(201).json({ data: { token: signToken(user), user } });
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const [[user]] = await pool.query(
    'SELECT id, name, email, role, password_hash FROM users WHERE email = ?',
    [email]
  );

  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) throw new AppError(401, 'Email atau kata sandi salah.');

  res.json({ data: { token: signToken(user), user: publicUser(user) } });
}

export const me = (req, res) => res.json({ data: req.user });
