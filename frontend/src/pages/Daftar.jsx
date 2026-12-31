import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'

const Daftar = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register, user, isAuthenticated, authLoading } = useAuth()
  const navigate = useNavigate()

  // Jika sudah login, langsung alihkan agar tidak membuka halaman daftar lagi
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(user?.role === 'admin' ? '/admin' : '/', { replace: true })
    }
  }, [authLoading, isAuthenticated, user?.role, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      return setError('Semua kolom wajib diisi.')
    }
    if (name.trim().length < 2) return setError('Nama lengkap minimal 2 karakter.')
    if (password.length < 6) return setError('Kata sandi minimal 6 karakter.')
    if (password !== confirmPassword) return setError('Konfirmasi kata sandi tidak cocok.')

    setLoading(true)
    const result = await register(name.trim(), email.trim(), password)
    setLoading(false)

    if (result.ok) {
      toast.success('Pendaftaran berhasil!')
      navigate('/', { replace: true })
    } else {
      setError(result.message)
    }
  }

  const inputClass =
    'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all'

  return (
    <div className="min-h-screen bg-cream flex">
      <div className="hidden lg:flex lg:w-[45%] bg-navy relative overflow-hidden items-center justify-center p-12">
        <div className="hero-dots absolute inset-0 pointer-events-none" />
        <div className="absolute bottom-[-80px] left-[-60px] w-[300px] h-[300px] rounded-full bg-violet-500/[0.06] pointer-events-none animate-float" />
        <div className="relative max-w-md">
          <div className="flex items-center gap-2.5 mb-10">
            <span className="bg-violet-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg">📚</span>
            <span className="text-white font-display font-bold text-2xl">PustaLoka</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-snug">
            Bergabung dengan<br />komunitas <em className="text-violet-300 not-italic">pembaca.</em>
          </h2>
          <p className="text-slate-400 mt-4 text-sm leading-relaxed">
            Buat akun untuk mulai meminjam buku dari koleksi perpustakaan digital kami. Gratis dan mudah.
          </p>
          <div className="mt-12 space-y-3">
            {['✓ Akses katalog lengkap', '✓ Pinjam buku kapan saja', '✓ Pantau riwayat peminjaman'].map((item) => (
              <p key={item} className="text-sm text-slate-400">{item}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <span className="bg-violet-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">📚</span>
            <span className="text-gray-900 font-display font-bold text-lg">PustaLoka</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Daftar Akun Baru</h1>
          <p className="text-sm text-gray-500 mt-1.5">Buat akun untuk mulai meminjam buku</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Masukkan nama lengkap"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="nama@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Kata Sandi</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="Minimal 6 karakter"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Konfirmasi Kata Sandi</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder="Ulangi kata sandi"
                required
              />
            </div>
            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark disabled:opacity-60 text-white py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer hover:shadow-lg hover:shadow-violet-600/20"
            >
              {loading ? 'Memproses...' : 'Daftar'}
            </button>
          </form>
          <p className="text-sm text-gray-500 text-center mt-6">
            Sudah punya akun?{' '}
            <Link to="/masuk" className="text-primary hover:underline font-semibold">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Daftar