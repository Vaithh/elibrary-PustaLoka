-- PustaLoka schema (MySQL 8 / MariaDB 10.5+)
-- Semua waktu disimpan dalam UTC.

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('admin','member') NOT NULL DEFAULT 'member',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS books (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title       VARCHAR(255) NOT NULL,
  author      VARCHAR(150) NOT NULL,
  publisher   VARCHAR(150) NOT NULL,
  `year`      SMALLINT UNSIGNED NOT NULL,
  isbn        VARCHAR(20)  NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  stock       INT UNSIGNED NOT NULL DEFAULT 0,   -- eksemplar yang tersedia dipinjam
  description TEXT NULL,
  source_url  VARCHAR(500) NULL,                 -- tautan sumber bacaan (opsional)
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_books_isbn (isbn),
  KEY idx_books_category (category_id),
  KEY idx_books_title (title),
  KEY idx_books_author (author),
  CONSTRAINT fk_books_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Status peminjaman TIDAK disimpan, melainkan diturunkan:
--   return_date terisi                               -> dikembalikan
--   return_date NULL & return_requested_at terisi    -> menunggu_konfirmasi
--   return_date NULL & due_date lewat                -> terlambat
--   return_date NULL & belum jatuh tempo             -> dipinjam
CREATE TABLE IF NOT EXISTS borrowings (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id             INT UNSIGNED NOT NULL,
  book_id             INT UNSIGNED NOT NULL,
  borrow_date         DATETIME NOT NULL,
  due_date            DATETIME NOT NULL,
  return_requested_at DATETIME NULL,
  return_date         DATETIME NULL,
  -- Trik "partial unique index": bernilai 1 hanya saat peminjaman aktif, NULL jika sudah kembali.
  -- Selama status masih menunggu_konfirmasi (return_date NULL), anggota tetap tidak bisa pinjam buku yang sama dua kali.
  is_active           TINYINT GENERATED ALWAYS AS (IF(return_date IS NULL, 1, NULL)) STORED,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_borrowings_active (user_id, book_id, is_active),
  KEY idx_borrowings_user (user_id, borrow_date),
  KEY idx_borrowings_book (book_id),
  KEY idx_borrowings_open (return_date, due_date),
  CONSTRAINT fk_borrowings_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_borrowings_book FOREIGN KEY (book_id)
    REFERENCES books (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;