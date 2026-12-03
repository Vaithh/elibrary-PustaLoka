import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../data/dummyCategories'
import { API_BASE_URL } from '../config/api'
import BookCard from '../components/BookCard'
import Reveal from '../components/Reveal'

const Beranda = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api_buku.php`)
      .then((res) => res.json())
      .then((data) => {
        const mapped = data.map((item) => ({
          id: Number(item.id),
          title: item.judul,
          author: item.penulis,
          categoryId: Number(item.id_kategori),
          categoryName: item.kategori,
          stock: item.status === 'Tersedia' ? 5 : 0,
          status: item.status,
          sumber_url: item.sumber_url,
        }))
        setBooks(mapped)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-navy text-white relative overflow-hidden py-16 sm:py-24">
        <div className="hero-dots absolute inset-0 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-violet-300 bg-violet-500/10 border border-violet-400/20 px-3 py-1 rounded-full mb-4">
                Perpustakaan Digital
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
                Jelajahi Ribuan Ilmu dalam <em className="text-violet-300 not-italic">Satu Genggaman.</em>
              </h1>
              <p className="text-slate-300 mt-4 text-sm sm:text-base leading-relaxed">
                Temukan koleksi buku pilihan dari 7 kategori utama, baca langsung sumbernya, atau pinjam secara digital kapan saja.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/katalog"
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                >
                  Jelajahi Katalog
                </Link>
                <Link
                  to="/daftar"
                  className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all"
                >
                  Daftar Anggota
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-8 pt-6 border-t border-white/10">
                <div>
                  <p className="text-2xl font-bold text-white">{books.length || 70}</p>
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

        {loading ? (
          <p className="text-sm text-gray-500">Memuat koleksi buku...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {books.slice(0, 10).map((book, i) => (
              <Reveal key={book.id} delay={i * 40}>
                <a
                  href={book.sumber_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <BookCard book={book} />
                </a>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Beranda