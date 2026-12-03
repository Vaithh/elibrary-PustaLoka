import React, { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-toastify'
import { api } from '../../config/api'

const KelolaPeminjaman = () => {
  const [borrowings, setBorrowings] = useState([])
  const [filterStatus, setFilterStatus] = useState('semua')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)

  const fetchAllBorrowings = useCallback(() => {
    setLoading(true)
    api
      .get('/borrowings', { status: filterStatus, page, limit: 20 })
      .then((res) => {
        setBorrowings(res.data)
        setTotalPages(res.meta.totalPages)
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [filterStatus, page])

  useEffect(() => {
    fetchAllBorrowings()
  }, [fetchAllBorrowings])

  const handleReturn = async (item) => {
    try {
      await api.patch(`/borrowings/${item.id}/return`)
      toast.success('Status peminjaman diperbarui menjadi dikembalikan.')
      fetchAllBorrowings()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const filtered = borrowings

  const formatDate = (str) =>
    str ? new Date(str).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">Kelola Peminjaman</h1>
            <p className="text-sm text-gray-500 mt-1">Pantau dan konfirmasi pengembalian buku anggota</p>
          </div>

          <div className="flex gap-2">
            {['semua', 'dipinjam', 'terlambat', 'dikembalikan'].map((st) => (
              <button
                key={st}
                onClick={() => { setFilterStatus(st); setPage(1) }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                  filterStatus === st
                    ? 'bg-primary text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="py-3.5 px-4">Anggota</th>
                  <th className="py-3.5 px-4">Judul Buku</th>
                  <th className="py-3.5 px-4">Tgl Pinjam</th>
                  <th className="py-3.5 px-4">Tenggat</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan="6" className="py-6 text-center text-gray-500">Memuat data...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="6" className="py-6 text-center text-gray-500">Tidak ada data peminjaman.</td></tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="py-3.5 px-4 font-medium text-gray-900">{item.userName}</td>
                      <td className="py-3.5 px-4 text-gray-700">{item.bookTitle}</td>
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
                            onClick={() => handleReturn(item)}
                            className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Tandai Dikembalikan
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Dikembalikan {formatDate(item.returnDate)}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-4 text-sm">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white disabled:opacity-40 cursor-pointer"
            >
              ← Sebelumnya
            </button>
            <span className="text-gray-500">Halaman {page} dari {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white disabled:opacity-40 cursor-pointer"
            >
              Berikutnya →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default KelolaPeminjaman