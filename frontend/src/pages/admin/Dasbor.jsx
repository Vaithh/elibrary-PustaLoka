import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../config/api'

const statusBadge = {
  dipinjam: { label: 'Dipinjam', cls: 'bg-amber-100 text-amber-700' },
  menunggu_konfirmasi: { label: 'Menunggu ACC', cls: 'bg-violet-100 text-violet-700' },
  terlambat: { label: 'Terlambat', cls: 'bg-red-100 text-red-700' },
  dikembalikan: { label: 'Dikembalikan', cls: 'bg-green-100 text-green-700' },
}

const Dasbor = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const val = (v) => (loading ? '...' : v ?? 0)
  const recent = stats?.recentBorrowings ?? []

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">Dasbor Admin</h1>
            <p className="text-sm text-gray-500 mt-1">Ringkasan data perpustakaan PustaLoka secara real-time</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/buku" className="bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-xl text-sm font-semibold">
              Kelola Buku
            </Link>
            <Link to="/admin/peminjaman" className="bg-white border border-gray-300 hover:border-primary text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold">
              Kelola Peminjaman
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Total Buku</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{val(stats?.totalBooks)}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Anggota</p>
            <p className="text-2xl font-bold text-primary mt-1">{val(stats?.totalMembers)}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Sedang Dipinjam</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{val(stats?.activeBorrowings)}</p>
          </div>
          <Link
            to="/admin/peminjaman"
            className="bg-white border border-violet-200 hover:border-primary rounded-xl p-5 shadow-sm transition-colors block"
          >
            <p className="text-xs font-medium text-violet-600">Menunggu ACC</p>
            <p className="text-2xl font-bold text-violet-700 mt-1">{val(stats?.pendingReturns)}</p>
          </Link>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Terlambat</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{val(stats?.lateBorrowings)}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-gray-900 mb-4">Peminjaman Terbaru</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-gray-500">
                <tr>
                  <th className="py-2.5 px-3">Peminjam</th>
                  <th className="py-2.5 px-3">Judul Buku</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recent.map((item) => {
                  const badge = statusBadge[item.status] || statusBadge.dipinjam
                  return (
                    <tr key={item.id}>
                      <td className="py-3 px-3 font-medium text-gray-800">{item.userName}</td>
                      <td className="py-3 px-3 text-gray-600">{item.bookTitle}</td>
                      <td className="py-3 px-3">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dasbor