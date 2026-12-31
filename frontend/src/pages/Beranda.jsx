import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api, fetchCategories } from '../config/api'
import { useAuth } from '../context/AuthContext'
import BookCard from '../components/BookCard'
import Reveal from '../components/Reveal'

const Beranda = () => {
  const { user, isAuthenticated } = useAuth()
  const [books, setBooks] = useState([])
  const [totalBooks, setTotalBooks] = useState(0)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/books', { limit: 10 }), fetchCategories()])
      .then(([booksRes, cats]) => {
        setBooks(booksRes.data)
        setTotalBooks(booksRes.meta.total)
        setCategories(cats)
      })
      .catch((err) => {
        setError(err.message || 'Gagal memuat data perpustakaan.')
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-navy text-white relative overflow-hidden py-16 sm:py-24">
        <div className="hero-dots absolute inset-0 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Reveal>
            <div className="max-w-2xl">
              {isAuthenticated && (
                <span className="inline-block text-xs font-semibold tracking-wide text-violet-200 bg-violet-500/15 border border-violet-400/25 px-3 py-1 rounded-full mb-4">
                  Selamat datang kembali, {user?.name}
                </span>
              )}
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
                Jelajahi Ribuan Ilmu dalam <em className="text-violet-300 not-italic">Satu Genggaman.</em>
              </h1>
              <p className="text-slate-300 mt-4 text-sm sm:text-base leading-relaxed">
                Temukan koleksi buku pilihan dari{' '}
                {categories.length > 0 ? `${categories.length} kategori utama` : 'berbagai kategori'},
                baca langsung sumbernya, atau pinjam secara digital kapan saja.
              </p>

              {/* Tombol utama menyesuaikan status login dan peran */}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/katalog"
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                >
                  Jelajahi Katalog
                </Link>

                {!isAuthenticated ? (
                  <Link
                    to="/daftar"
                    className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                  >
                    Daftar Anggota
                  </Link>
                ) : user?.role === 'admin' ? (
                  <Link
                    to="/admin"
                    className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                  >
                    Buka Dasbor Admin
                  </Link>
                ) : (
                  <Link
                    to="/riwayat"
                    className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                  >
                    Riwayat Peminjaman
                  </Link>
                )}
              </div>

              <div className="mt-10 flex items-center gap-8 pt-6 border-t border-white/10">
                <div>
                  <p className="text-2xl font-bold text-white">{totalBooks}</p>
                  <p className="text-xs text-slate-400">Koleksi Buku</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{categories.length}</p>
                  <p className="text-xs text-slate-400">Kategori</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">24/7</p>
                  <p className="text-xs text-slate-400">Akses Online</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <Reveal>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-gray-900 mb-4">Kategori Buku</h2>
          <div className="flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/katalog?category=${cat.id}`}
                className="bg-white hover:bg-violet-50 border border-gray-200 hover:border-violet-300 text-gray-700 hover:text-primary px-4 py-2 rounded-xl text-sm font-medium transition-all"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-gray-900">Koleksi Pilihan</h2>
            <p className="text-sm text-gray-500 mt-0.5">Beberapa buku populer dari berbagai kategori</p>
          </div>
          <Link to="/katalog" className="text-sm font-semibold text-primary hover:underline">
            Lihat Semua →
          </Link>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-6 text-center">
            {error}
          </div>
        ) : loading ? (
          <p className="text-sm text-gray-500">Memuat koleksi buku...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {books.map((book, i) => (
              <Reveal key={book.id} delay={i * 40}>
                <BookCard book={book} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Beranda