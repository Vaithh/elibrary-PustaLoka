import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { API_BASE_URL } from '../config/api'

const RiwayatPeminjaman = () => {
  const { user } = useAuth()
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchHistory = useCallback(() => {
    if (!user?.id) return
    setLoading(true)
    fetch(`${API_BASE_URL}/backend/api_peminjaman.php?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setBorrowings(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [user?.id])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const handleKembalikan = async (item) => {
    try {
      const res = await fetch(`${API_BASE_URL}/backend/api_peminjaman.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'kembalikan',
          id: item.id,
          bookId: item.bookId,
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success('Buku berhasil dikembalikan!')
        fetchHistory()
      } else {
        toast.error(data.message || 'Gagal mengembalikan buku.')
      }
    } catch {
      toast.error('Koneksi ke server gagal.')
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">Riwayat Peminjaman</h1>
            <p className="text-sm text-gray-500 mt-1">Daftar buku yang pernah dan sedang Anda pinjam</p>
          </div>
          <Link to="/katalog" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-xl text-sm font-semibold">
            + Pinjam Buku
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-500 border border-gray-200">Memuat riwayat...</div>
        ) : borrowings.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
            <p className="text-gray-500 mb-3">Anda belum memiliki riwayat peminjaman buku.</p>
            <Link to="/katalog" className="text-primary font-semibold hover:underline">Lihat Katalog Buku</Link>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Judul Buku</th>
                    <th className="py-3.5 px-4 font-semibold">Tgl Pinjam</th>
                    <th className="py-3.5 px-4 font-semibold">Tenggat</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {borrowings.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/60">
                      <td className="py-3.5 px-4 font-medium text-gray-900">{item.bookTitle}</td>
                      <td className="py-3.5 px-4 text-gray-600">{formatDate(item.borrowDate)}</td>
                      <td className="py-3.5 px-4 text-gray-600">{formatDate(item.dueDate)}</td>
                      <td className="py-3.5 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          item.status === 'dikembalikan'
                            ? 'bg-green-100 text-green-700'
                            : item.status === 'terlambat'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {item.status !== 'dikembalikan' ? (
                          <button
                            onClick={() => handleKembalikan(item)}
                            className="text-xs font-semibold bg-violet-50 hover:bg-violet-100 text-primary px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Kembalikan
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Selesai ({formatDate(item.returnDate)})</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default RiwayatPeminjaman