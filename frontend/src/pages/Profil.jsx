import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { API_BASE_URL } from '../config/api'

const Profil = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ total: 0, aktif: 0, selesai: 0 })

  useEffect(() => {
    if (!user?.id) return
    fetch(`${API_BASE_URL}/backend/api_peminjaman.php?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const aktif = data.filter((d) => d.status !== 'dikembalikan').length
          const selesai = data.filter((d) => d.status === 'dikembalikan').length
          setStats({ total: data.length, aktif, selesai })
        }
      })
      .catch(() => {})
  }, [user?.id])

  const handleLogout = () => {
    logout()
    navigate('/masuk')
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
                  {user?.role}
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

          <div className="flex flex-wrap gap-3">
            <Link to="/riwayat" className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
              Lihat Riwayat Peminjaman
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="bg-navy text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
                Buka Dasbor Admin
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profil