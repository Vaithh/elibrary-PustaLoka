import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { api } from '../config/api'

const statusBadge = {
  dipinjam: { label: 'Dipinjam', cls: 'bg-amber-100 text-amber-700' },
  menunggu_konfirmasi: { label: 'Menunggu ACC', cls: 'bg-violet-100 text-violet-700' },
  terlambat: { label: 'Terlambat', cls: 'bg-red-100 text-red-700' },
  dikembalikan: { label: 'Dikembalikan', cls: 'bg-green-100 text-green-700' },
}

const filterTabs = [
  { key: 'semua', label: 'Semua' },
  { key: 'dipinjam', label: 'Dipinjam' },
  { key: 'menunggu_konfirmasi', label: 'Menunggu ACC' },
  { key: 'terlambat', label: 'Terlambat' },
  { key: 'dikembalikan', label: 'Dikembalikan' },
]

const RiwayatPeminjaman = () => {
  const { user } = useAuth()
  const [borrowings, setBorrowings] = useState([])
  const [filterStatus, setFilterStatus] = useState('semua')
  const [loading, setLoading] = useState(true)
  const [submittingId, setSubmittingId] = useState(null)

  const fetchHistory = useCallback(() => {
    if (!user?.id) return
    setLoading(true)
    api
      .get('/borrowings/me', { status: filterStatus, limit: 100 })
      .then((res) => setBorrowings(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [user?.id, filterStatus])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  // Mengajukan pengembalian buku (status jadi menunggu_konfirmasi sampai di-ACC admin)
  const handleAjukanKembali = async (item) => {
    setSubmittingId(item.id)
    try {
      await api.patch(`/borrowings/${item.id}/request-return`)
      toast.success('Pengajuan pengembalian terkirim! Menunggu ACC dari admin.')
      fetchHistory()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmittingId(null)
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">Riwayat Peminjaman</h1>
            <p className="text-sm text-gray-500 mt-1">Daftar buku yang pernah dan sedang Anda pinjam</p>
          </div>
          <Link to="/katalog" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-xl text-sm font-semibold self-start sm:self-auto">
            + Pinjam Buku
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                filterStatus === tab.key
                  ? 'bg-primary text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-500 border border-gray-200">
            Memuat riwayat...
          </div>
        ) : borrowings.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
            <p className="text-gray-500 mb-3">
              {filterStatus === 'semua'
                ? 'Anda belum memiliki riwayat peminjaman buku.'
                : 'Tidak ada peminjaman dengan status ini.'}
            </p>
            {filterStatus === 'semua' && (
              <Link to="/katalog" className="text-primary font-semibold hover:underline">
                Lihat Katalog Buku
              </Link>
            )}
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
                  {borrowings.map((item) => {
                    const badge = statusBadge[item.status] || statusBadge.dipinjam
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/60">
                        <td className="py-3.5 px-4 font-medium text-gray-900">{item.bookTitle}</td>
                        <td className="py-3.5 px-4 text-gray-600">{formatDate(item.borrowDate)}</td>
                        <td className="py-3.5 px-4 text-gray-600">{formatDate(item.dueDate)}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {item.status === 'dipinjam' || item.status === 'terlambat' ? (
                            <button
                              onClick={() => handleAjukanKembali(item)}
                              disabled={submittingId === item.id}
                              className="text-xs font-semibold bg-violet-50 hover:bg-violet-100 disabled:opacity-50 text-primary px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              {submittingId === item.id ? 'Mengirim...' : 'Ajukan Pengembalian'}
                            </button>
                          ) : item.status === 'menunggu_konfirmasi' ? (
                            <span className="text-xs font-medium text-violet-600">
                              Menunggu ACC Admin
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">
                              Selesai ({formatDate(item.returnDate)})
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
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