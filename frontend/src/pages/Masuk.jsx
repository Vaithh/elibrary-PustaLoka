import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import ParticleNetwork from '../components/ParticleNetwork'
import PastelFloatingShapes from '../components/PastelFloatingShapes'

const Masuk = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, user, isAuthenticated, authLoading } = useAuth()
  const navigate = useNavigate()

  // Jika sudah login, langsung alihkan sesuai peran agar tidak melihat form login lagi
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(user?.role === 'admin' ? '/admin' : '/', { replace: true })
    }
  }, [authLoading, isAuthenticated, user?.role, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Email dan kata sandi wajib diisi.')

    setLoading(true)
    const result = await login(email, password)
    setLoading(false)

    if (result.ok) {
      toast.success('Berhasil masuk!')
      navigate(result.user?.role === 'admin' ? '/admin' : '/', { replace: true })
    } else {
      setError(result.message)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Panel Kiri: Foto Perpustakaan Transparan + Golden Particle Network */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-[#140a24] via-[#221042] to-[#170c2b] relative overflow-hidden items-center justify-center p-12">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity pointer-events-none"
          style={{ backgroundImage: "url('/hero-library.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140a24]/75 via-[#221042]/65 to-[#170c2b]/90 pointer-events-none" />
        <ParticleNetwork
          particleCount={35}
          color="250, 204, 21"
          connectionDist={145}
          mouseRadius={140}
          maxPush={48}
        />

        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-2.5 mb-10">
            <span className="bg-violet-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg">📚</span>
            <span className="text-white font-display font-bold text-2xl">PustaLoka</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-snug">
            Akses koleksi buku<br />digital <em className="text-amber-300 not-italic">kapan saja.</em>
          </h2>
          <p className="text-slate-300/90 mt-4 text-sm leading-relaxed">
            Masuk ke akun Anda untuk mulai mencari dan meminjam buku dari perpustakaan digital kami.
          </p>
          <div className="mt-12 flex items-center gap-8">
            {[
              { val: 'Digital', label: 'Koleksi' },
              { val: 'Multi', label: 'Kategori' },
              { val: '24/7', label: 'Online' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-white">{s.val}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel Kanan: Pastel Floating Shapes + Kartu Form Login */}
      <div className="flex-1 relative overflow-hidden flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <PastelFloatingShapes shapeCount={10} repelRadius={150} maxPush={60} showBottomBars />

        <div className="relative z-10 w-full max-w-sm bg-white/85 backdrop-blur-sm border border-gray-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="lg:hidden flex items-center gap-2 mb-6 justify-center">
            <span className="bg-violet-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">📚</span>
            <span className="text-gray-900 font-display font-bold text-lg">PustaLoka</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Masuk ke akun Anda</h1>
          <p className="text-sm text-gray-500 mt-1.5">Masukkan email dan kata sandi untuk melanjutkan</p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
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
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                placeholder="••••••••"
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
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
          <p className="text-sm text-gray-500 text-center mt-6">
            Belum punya akun?{' '}
            <Link to="/daftar" className="text-primary hover:underline font-semibold">
              Daftar di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Masuk