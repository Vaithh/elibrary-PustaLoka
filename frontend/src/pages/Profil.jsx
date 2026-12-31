import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../config/api'

const Profil = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ total: 0, aktif: 0, selesai: 0 })

  const isAdmin = user?.role === 'admin'

  // Hanya Anggota yang mengambil statistik peminjaman pribadinya
  useEffect(() => {
    if (!user?.id || isAdmin) return
    api
      .get('/borrowings/me', { limit: 1 })
      .then((res) => {
        const sum = res.meta.summary
        setStats({
          total: sum.total,
          aktif: sum.dipinjam + sum.terlambat + (sum.menunggu_konfirmasi || 0),
          selesai: sum.dikembalikan,
        })
      })
      .catch(() => {})
  }, [user?.id, isAdmin])

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-cream py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center font-display text-2xl font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-gray-900">{user?.name}</h1>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <span className="inline-block mt-1 text-xs font-semibold uppercase bg-violet-50 text-primary px-2.5 py-0.5 rounded-full">
                  {isAdmin ? 'Admin' : 'Anggota'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
            >
              Keluar
            </button>
          </div>

          {!isAdmin && (
            <div className="grid grid-cols-3 gap-4 my-6">
              <div className="bg-cream rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-xs text-gray-500 mt-1">Total Pinjaman</p>
              </div>
              <div className="bg-cream rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-amber-600">{stats.aktif}</p>
                <p className="text-xs text-gray-500 mt-1">Sedang Dipinjam</p>
              </div>
              <div className="bg-cream rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-green-600">{stats.selesai}</p>
                <p className="text-xs text-gray-500 mt-1">Dikembalikan</p>
              </div>
            </div>
          )}

          <div className={`flex flex-wrap gap-3 ${isAdmin ? 'mt-6' : ''}`}>
            {isAdmin ? (
              <>
                <Link to="/admin" className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
                  Buka Dasbor Admin
                </Link>
                <Link to="/admin/buku" className="bg-white border border-gray-300 hover:border-primary text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold">
                  Kelola Buku
                </Link>
                <Link to="/admin/peminjaman" className="bg-white border border-gray-300 hover:border-primary text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold">
                  Kelola Peminjaman
                </Link>
              </>
            ) : (
              <>
                <Link to="/riwayat" className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
                  Lihat Riwayat Peminjaman
                </Link>
                <Link to="/katalog" className="bg-white border border-gray-300 hover:border-primary text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold">
                  Jelajahi Katalog
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profil