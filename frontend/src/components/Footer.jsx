import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ParticleNetwork from './ParticleNetwork'

const Footer = () => {
  const { user, isAuthenticated } = useAuth()

  return (
    <footer className="bg-navy text-gray-400 relative overflow-hidden">
      <ParticleNetwork
        particleCount={24}
        color="250, 204, 21"
        connectionDist={140}
        mouseRadius={130}
        maxPush={42}
      />
      <div className="hero-dots absolute inset-0 pointer-events-none" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="bg-violet-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">📚</span>
              <span className="text-white font-display font-bold text-lg">PustaLoka</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              Sistem Informasi Perpustakaan Digital Universitas Gunadarma untuk memudahkan pengelolaan dan peminjaman buku.
            </p>
          </div>

          <div>
            <h4 className="text-white text-[10px] font-bold uppercase tracking-[0.15em] mb-4">Navigasi</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="text-gray-500 hover:text-violet-400 transition-colors">Beranda</Link></li>
              <li><Link to="/katalog" className="text-gray-500 hover:text-violet-400 transition-colors">Katalog Buku</Link></li>
              {!isAuthenticated ? (
                <>
                  <li><Link to="/masuk" className="text-gray-500 hover:text-violet-400 transition-colors">Masuk</Link></li>
                  <li><Link to="/daftar" className="text-gray-500 hover:text-violet-400 transition-colors">Daftar</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/profil" className="text-gray-500 hover:text-violet-400 transition-colors">Profil</Link></li>
                  {user?.role === 'admin' ? (
                    <li><Link to="/admin" className="text-gray-500 hover:text-violet-400 transition-colors">Dasbor Admin</Link></li>
                  ) : (
                    <li><Link to="/riwayat" className="text-gray-500 hover:text-violet-400 transition-colors">Riwayat Peminjaman</Link></li>
                  )}
                </>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-white text-[10px] font-bold uppercase tracking-[0.15em] mb-4">Layanan</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/katalog" className="text-gray-500 hover:text-violet-400 transition-colors">Pencarian Buku</Link></li>
              {!isAuthenticated ? (
                <>
                  <li><Link to="/masuk" className="text-gray-500 hover:text-violet-400 transition-colors">Peminjaman</Link></li>
                  <li><Link to="/daftar" className="text-gray-500 hover:text-violet-400 transition-colors">Pendaftaran Anggota</Link></li>
                </>
              ) : user?.role === 'admin' ? (
                <>
                  <li><Link to="/admin/buku" className="text-gray-500 hover:text-violet-400 transition-colors">Kelola Buku</Link></li>
                  <li><Link to="/admin/peminjaman" className="text-gray-500 hover:text-violet-400 transition-colors">Kelola Peminjaman</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/riwayat" className="text-gray-500 hover:text-violet-400 transition-colors">Peminjaman Saya</Link></li>
                  <li><Link to="/profil" className="text-gray-500 hover:text-violet-400 transition-colors">Akun Anggota</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-white text-[10px] font-bold uppercase tracking-[0.15em] mb-4">Informasi</h4>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li>Universitas Gunadarma</li>
              <li>React.js + Express.js + MySQL</li>
              <li>© 2026 PustaLoka</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.07] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-600">
          <span>© 2026 PustaLoka — Universitas Gunadarma</span>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-violet-400 transition-colors">Beranda</Link>
            <Link to="/katalog" className="hover:text-violet-400 transition-colors">Katalog</Link>
            {!isAuthenticated ? (
              <Link to="/masuk" className="hover:text-violet-400 transition-colors">Masuk</Link>
            ) : (
              <Link to="/profil" className="hover:text-violet-400 transition-colors">Profil</Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer