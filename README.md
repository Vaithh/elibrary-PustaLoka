# ELibrary - Sistem Informasi Perpustakaan Digital

Sistem informasi perpustakaan digital berbasis web yang dirancang untuk mempermudah pengelolaan data buku, peminjaman, pengembalian, serta pencarian katalog pustaka secara efisien dan terstruktur.

## Tech Stack

- **Frontend**: React (Vite), React Router, Tailwind CSS, Axios, React Icons, React Toastify
- **Backend**: Express.js, Node.js
- **Database**: MySQL

## Fitur Utama

- **Katalog & Pencarian Buku**: Menjelajahi koleksi pustaka, memfilter berdasarkan kategori, dan mencari buku berdasarkan judul atau penulis.
- **Manajemen Peminjaman**: Pengguna terdaftar dapat meminjam buku dan melihat riwayat peminjaman beserta status tenggat waktu.
- **Panel Administrasi**: Pengelolaan stok buku, data kategori, dan persetujuan serta pencatatan peminjaman secara menyeluruh.
- **Autentikasi Pengguna**: Sistem autentikasi berbasis peran (Admin dan Anggota/Member).

## Struktur Folder

```text
PustaLoka/
├── backend/            # Source code server Express.js & MySQL
├── frontend/           # Aplikasi web React + Vite + Tailwind CSS
│   ├── public/         # Aset statis
│   └── src/            # Komponen, halaman, dan state management
├── .gitignore          # Daftar file yang diabaikan Git
└── README.md           # Dokumentasi proyek
```

## Cara Menjalankan

### Prasyarat

- Node.js (versi 18 ke atas disarankan)
- npm atau yarn
- MySQL Server

### 1. Kloning Repository

```bash
git clone https://github.com/example/PustaLoka.git
cd PustaLoka
```

### 2. Menjalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

Aplikasi frontend akan berjalan di `http://localhost:5173`.

### 3. Menjalankan Backend

```bash
cd ../backend
npm install
npm run dev
```

Server backend akan aktif dan terhubung ke database MySQL.

## Status Proyek

**Dalam Pengembangan**
