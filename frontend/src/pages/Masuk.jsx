import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'

const Masuk = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { if (isAuthenticated) navigate('/', { replace: true }) }, [isAuthenticated, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Email dan kata sandi wajib diisi.')

    setLoading(true)
    const success = await login(email, password)
    setLoading(false)

    if (success) {
      toast.success('Berhasil masuk!')
      navigate('/')
    } else {
      setError('Email atau kata sandi salah.')
    }
  }

  return (
    <div className="min-h-screen bg-cream flex">
      <div className="hidden lg:flex lg:w-[45%] bg-navy relative overflow-hidden items-center justify-center p-12">
        <div className="hero-dots absolute inset-0 pointer-events-none" />
        <div className="absolute top-[-80px] right-[-60px] w-[300px] h-[300px] rounded-full bg-violet-500/[0.06] pointer-events-none animate-float" />
        <div className="relative max-w-md">
          <div className="flex items-center gap-2.5 mb-10">
            <span className="bg-violet-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg">📚</span>
            <span className="text-white font-display font-bold text-2xl">PustaLoka</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-snug">
            Akses koleksi buku<br />digital <em className="text-violet-300 not-italic">kapan saja.</em>
          </h2>
          <p className="text-slate-400 mt-4 text-sm leading-relaxed">Masuk ke akun Anda untuk mulai mencari dan meminjam buku dari perpustakaan digital kami.</p>
          <div className="mt-12 flex items-center gap-8">
            {[{ val: '70+', label: 'Koleksi' }, { val: '7', label: 'Kategori' }, { val: '24/7', label: 'Online' }].map((s) => (
              <div key={s.label}><p className="text-2xl font-bold text-white">{s.val}</p><p className="text-xs text-slate-500 mt-0.5">{s.label}</p></div>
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
          <h1 className="font-display text-2xl font-bold text-gray-900">Masuk ke akun Anda</h1>
          <p className="text-sm text-gray-500 mt-1.5">Masukkan email dan kata sandi untuk melanjutkan</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                placeholder="nama@email.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Kata Sandi</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                placeholder="••••••••" required />
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark disabled:opacity-60 text-white py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer hover:shadow-lg hover:shadow-violet-600/20">
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
          <p className="text-sm text-gray-500 text-center mt-6">Belum punya akun?{' '}<Link to="/daftar" className="text-primary hover:underline font-semibold">Daftar di sini</Link></p>
          <div className="bg-paper border border-gray-200 rounded-xl p-4 mt-6">
            <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2.5">Akun Demo</h2>
            <div className="space-y-2 text-xs text-gray-500">
              <div className="flex justify-between items-center"><span className="font-semibold text-gray-600">Admin</span><code className="bg-gray-100 px-2 py-0.5 rounded text-[11px]">admin@elibrary.com / admin123</code></div>
              <div className="flex justify-between items-center"><span className="font-semibold text-gray-600">Anggota</span><code className="bg-gray-100 px-2 py-0.5 rounded text-[11px]">budi@mail.com / budi123</code></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Masuk