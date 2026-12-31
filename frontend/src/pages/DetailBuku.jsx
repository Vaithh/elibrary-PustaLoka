import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { api } from '../config/api'

const DetailBuku = () => {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [borrowing, setBorrowing] = useState(false)

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    setLoading(true)
    api
      .get(`/books/${id}`)
      .then((res) => setBook(res.data))
      .catch(() => setBook(null))
      .finally(() => setLoading(false))
  }, [id])

  const handlePinjam = async () => {
    if (!isAuthenticated) {
      toast.info('Silakan masuk terlebih dahulu untuk meminjam buku.')
      navigate('/masuk')
      return
    }
    if (isAdmin) return

    setBorrowing(true)
    try {
      await api.post('/borrowings', { bookId: Number(book.id) })
      toast.success('Buku berhasil dipinjam! Cek menu Riwayat Peminjaman.')
      setBook((prev) => ({ ...prev, stock: prev.stock - 1 }))
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBorrowing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center text-gray-500">
        Memuat detail buku...
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
        <p className="text-gray-600 mb-4">Buku tidak ditemukan.</p>
        <Link to="/katalog" className="text-primary font-semibold hover:underline">
          ← Kembali ke Katalog
        </Link>
      </div>
    )
  }

  const tersedia = book.stock > 0
  const statusLabel = tersedia ? `Tersedia (${book.stock})` : 'Stok Habis'

  return (
    <div className="min-h-screen bg-cream py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/katalog" className="inline-flex items-center text-sm text-gray-500 hover:text-primary mb-6">
          ← Kembali ke Katalog
        </Link>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-navy text-white rounded-xl p-6 flex flex-col justify-between min-h-[260px]">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-300">{book.categoryName}</span>
            <div>
              <h2 className="font-display text-xl font-bold leading-snug">{book.title}</h2>
              <p className="text-sm text-slate-300 italic mt-2">{book.author}</p>
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="text-xs font-semibold bg-violet-50 text-primary px-3 py-1 rounded-full">
                  {book.categoryName}
                </span>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    tersedia ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">{book.title}</h1>
              <p className="text-base text-gray-600 mt-1">
                Penulis: <span className="font-medium text-gray-800">{book.author}</span>
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {book.publisher} · {book.year} · ISBN {book.isbn}
              </p>

              <p className="text-sm text-gray-500 mt-5 leading-relaxed">
                {book.description ||
                  `Buku kategori ${book.categoryName} karya ${book.author} tersedia dalam koleksi digital PustaLoka.`}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
              {book.sourceUrl && (
                <a
                  href={book.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                >
                  Baca Sumber Buku ↗
                </a>
              )}

              {isAdmin ? (
                <Link
                  to="/admin/buku"
                  className="border border-gray-300 hover:border-primary text-gray-700 hover:text-primary px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                >
                  Kelola di Halaman Admin
                </Link>
              ) : (
                <button
                  onClick={handlePinjam}
                  disabled={!tersedia || borrowing}
                  className="border border-gray-300 hover:border-primary text-gray-700 hover:text-primary disabled:opacity-50 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                >
                  {borrowing
                    ? 'Memproses...'
                    : !tersedia
                    ? 'Stok Habis'
                    : isAuthenticated
                    ? 'Pinjam Buku (7 Hari)'
                    : 'Masuk untuk Meminjam'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DetailBuku