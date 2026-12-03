import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { API_BASE_URL } from '../config/api'

const DetailBuku = () => {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [borrowing, setBorrowing] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api_buku.php`)
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((item) => String(item.id) === String(id))
        setBook(found || null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const handlePinjam = async () => {
    if (!isAuthenticated) {
      toast.info('Silakan masuk terlebih dahulu untuk meminjam buku.')
      navigate('/masuk')
      return
    }

    setBorrowing(true)
    try {
      const res = await fetch(`${API_BASE_URL}/backend/api_peminjaman.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'pinjam',
          userId: user.id,
          bookId: Number(book.id),
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success('Buku berhasil dipinjam! Cek menu Riwayat Peminjaman.')
        setBook((prev) => ({ ...prev, status: 'Dipinjam' }))
      } else {
        toast.error(data.message || 'Gagal meminjam buku.')
      }
    } catch {
      toast.error('Terjadi kesalahan koneksi ke server.')
    } finally {
      setBorrowing(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-cream flex items-center justify-center text-gray-500">Memuat detail buku...</div>
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
        <p className="text-gray-600 mb-4">Buku tidak ditemukan.</p>
        <Link to="/katalog" className="text-primary font-semibold hover:underline">← Kembali ke Katalog</Link>
      </div>
    )
  }

  const tersedia = book.status === 'Tersedia'

  return (
    <div className="min-h-screen bg-cream py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/katalog" className="inline-flex items-center text-sm text-gray-500 hover:text-primary mb-6">
          ← Kembali ke Katalog
        </Link>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-navy text-white rounded-xl p-6 flex flex-col justify-between min-h-[260px]">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-300">{book.kategori}</span>
            <div>
              <h2 className="font-display text-xl font-bold leading-snug">{book.judul}</h2>
              <p className="text-sm text-slate-300 italic mt-2">{book.penulis}</p>
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="text-xs font-semibold bg-violet-50 text-primary px-3 py-1 rounded-full">
                  {book.kategori}
                </span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${tersedia ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {book.status}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">{book.judul}</h1>
              <p className="text-base text-gray-600 mt-1">Penulis: <span className="font-medium text-gray-800">{book.penulis}</span></p>

              <p className="text-sm text-gray-500 mt-5 leading-relaxed">
                Buku kategori <strong>{book.kategori}</strong> karya <strong>{book.penulis}</strong> tersedia dalam koleksi digital PustaLoka. Anda dapat langsung membuka sumber bacaan atau mencatat peminjaman ke akun Anda.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
              <a
                href={book.sumber_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
              >
                Baca Sumber Buku ↗
              </a>

              <button
                onClick={handlePinjam}
                disabled={!tersedia || borrowing}
                className="border border-gray-300 hover:border-primary text-gray-700 hover:text-primary disabled:opacity-50 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
              >
                {borrowing ? 'Memproses...' : tersedia ? 'Pinjam Buku (7 Hari)' : 'Sedang Dipinjam'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DetailBuku