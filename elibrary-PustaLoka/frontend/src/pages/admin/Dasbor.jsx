import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'

const Dasbor = () => {
  const [books, setBooks] = useState([])
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/api_buku.php`).then((r) => r.json()),
      fetch(`${API_BASE_URL}/backend/api_peminjaman.php`).then((r) => r.json()),
    ])
      .then(([booksData, borrowData]) => {
        setBooks(Array.isArray(booksData) ? booksData : [])
        setBorrowings(Array.isArray(borrowData) ? borrowData : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const tersedia = books.filter((b) => b.status === 'Tersedia').length
  const dipinjam = borrowings.filter((p) => p.status !== 'dikembalikan').length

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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Total Buku</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{loading ? '...' : books.length}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Buku Tersedia</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{loading ? '...' : tersedia}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Sedang Dipinjam</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{loading ? '...' : dipinjam}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Total Transaksi</p>
            <p className="text-2xl font-bold text-primary mt-1">{loading ? '...' : borrowings.length}</p>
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
                {borrowings.slice(0, 5).map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-3 font-medium text-gray-800">{item.userName}</td>
                    <td className="py-3 px-3 text-gray-600">{item.bookTitle}</td>
                    <td className="py-3 px-3">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        item.status === 'dikembalikan' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dasbor