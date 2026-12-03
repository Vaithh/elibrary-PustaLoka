import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { HiBars3, HiXMark } from 'react-icons/hi2'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => { logout(); setIsOpen(false); navigate('/') }
  const closeMenu = () => setIsOpen(false)

  const linkClass = (path) =>
    location.pathname === path ? 'text-white font-semibold' : 'text-gray-400 hover:text-white transition-colors'

  const mobileLinkClass = (path) =>
    `block px-3 py-2 rounded-lg text-base font-medium ${
      location.pathname === path ? 'text-white bg-white/10' : 'text-gray-300 hover:text-white hover:bg-white/5'
    }`

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'nav-scrolled shadow-lg' : 'bg-navy/80 backdrop-blur-sm'
    } text-white border-b border-white/10`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5 text-lg font-bold hover:opacity-90 transition-opacity">
            <span className="bg-violet-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">📚</span>
            <span className="font-display">PustaLoka</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm">
            <Link to="/" className={linkClass('/')}>Beranda</Link>
            <Link to="/katalog" className={linkClass('/katalog')}>Katalog Buku</Link>
          </div>

          <div className="hidden md:flex items-center gap-3 text-sm">
            {!isAuthenticated ? (
              <>
                <Link to="/masuk" className="text-gray-400 hover:text-white px-3 py-2 rounded-lg font-medium transition-colors">Masuk</Link>
                <Link to="/daftar" className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg font-medium transition-all hover:shadow-lg hover:shadow-violet-600/25">Daftar</Link>
              </>
            ) : (
              <>
                {user?.role === 'admin' && <Link to="/admin" className={linkClass('/admin')}>Dasbor Admin</Link>}
                {user?.role === 'member' && <Link to="/riwayat" className={linkClass('/riwayat')}>Riwayat</Link>}
                <Link to="/profil" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
                  <span className="w-7 h-7 bg-violet-600 rounded-full flex items-center justify-center text-xs font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
                  <span className="font-medium">{user?.name}</span>
                </Link>
                <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 px-2 py-2 font-medium cursor-pointer transition-colors">Keluar</button>
              </>
            )}
          </div>

          <div className="flex md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-400 hover:text-white p-2" aria-label="Menu">
              {isOpen ? <HiXMark className="w-6 h-6" /> : <HiBars3 className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-navy border-t border-white/10 px-4 pt-2 pb-4 space-y-1">
          <Link to="/" onClick={closeMenu} className={mobileLinkClass('/')}>Beranda</Link>
          <Link to="/katalog" onClick={closeMenu} className={mobileLinkClass('/katalog')}>Katalog Buku</Link>
          <div className="border-t border-white/10 pt-2 mt-2">
            {!isAuthenticated ? (
              <div className="space-y-2">
                <Link to="/masuk" onClick={closeMenu} className={mobileLinkClass('/masuk')}>Masuk</Link>
                <Link to="/daftar" onClick={closeMenu} className="block text-center bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg text-base font-medium">Daftar</Link>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="px-3 py-2 flex items-center gap-2">
                  <span className="w-7 h-7 bg-violet-600 rounded-full flex items-center justify-center text-xs font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
                  <span className="text-sm text-white font-medium">{user?.name}</span>
                  <span className="text-xs bg-white/10 text-gray-400 px-2 py-0.5 rounded ml-auto">{user?.role === 'admin' ? 'Admin' : 'Anggota'}</span>
                </div>
                <Link to="/profil" onClick={closeMenu} className={mobileLinkClass('/profil')}>Profil</Link>
                {user?.role === 'admin'
                  ? <Link to="/admin" onClick={closeMenu} className={mobileLinkClass('/admin')}>Dasbor Admin</Link>
                  : <Link to="/riwayat" onClick={closeMenu} className={mobileLinkClass('/riwayat')}>Riwayat Peminjaman</Link>
                }
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-red-400 hover:bg-white/5 cursor-pointer">Keluar</button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
