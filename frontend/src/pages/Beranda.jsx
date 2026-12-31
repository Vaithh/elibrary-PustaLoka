import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  HiMagnifyingGlass,
  HiArrowRight,
  HiBookOpen,
  HiClock,
  HiSquares2X2,
  HiUserPlus,
} from 'react-icons/hi2'
import { api, fetchCategories } from '../config/api'
import { useAuth } from '../context/AuthContext'
import BookCard from '../components/BookCard'
import Reveal from '../components/Reveal'
import ParticleNetwork from '../components/ParticleNetwork'
import PastelFloatingShapes from '../components/PastelFloatingShapes'

const Beranda = () => {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/books', { limit: 10 }), fetchCategories()])
      .then(([booksRes, cats]) => {
        setBooks(booksRes.data)
        setCategories(cats)
      })
      .catch((err) => {
        setError(err.message || 'Gagal memuat data perpustakaan.')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const q = searchTerm.trim()
    navigate(q ? `/katalog?search=${encodeURIComponent(q)}` : '/katalog')
  }

  return (
    <div className="bg-cream min-h-screen">
      {/* ═══ HERO: Desain Orisinal PustaLoka (Ungu Gunadarma + Aksen Emas) ═══ */}
      <section className="relative bg-gradient-to-br from-[#140a24] via-[#221042] to-[#170c2b] text-white overflow-hidden py-16 sm:py-24">
        {/* Foto latar perpustakaan transparan (taruh gambar di frontend/public/hero-library.jpg) */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity pointer-events-none"
          style={{ backgroundImage: "url('/hero-library.jpg')" }}
        />
        {/* Gradasi ungu lembut agar teks & partikel tetap tajam terbaca */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#140a24]/75 via-[#221042]/65 to-[#170c2b]/90 pointer-events-none" />
        {/* Cahaya ambient ungu lembut + Particle Network kuning emas berpaku tetap */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-10 w-[340px] h-[340px] rounded-full bg-amber-400/[0.06] blur-3xl pointer-events-none" />
        <ParticleNetwork
          particleCount={60}
          color="250, 204, 21"
          connectionDist={165}
          mouseRadius={155}
          maxPush={62}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal>
            {/* Penanda identitas halus */}
            <div className="inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-amber-200/90 bg-white/[0.06] border border-white/10 backdrop-blur-sm px-3.5 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
              {isAuthenticated ? `Halo, ${user?.name}` : 'Universitas Gunadarma'}
            </div>

            {/* Judul editorial serif */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-[#f7f2e4]">
              Pustaka Digital{' '}
              <span className="italic bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                PustaLoka
              </span>
            </h1>

            {/* Deskripsi bebas angka agar selalu relevan saat koleksi terus bertambah */}
            <p className="text-slate-300/90 mt-5 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Temukan referensi kuliah, literatur ilmiah, hingga bacaan fiksi pilihan.
              Telusuri katalog, pinjam buku, dan pantau pengembalian dalam satu tempat.
            </p>

            {/* Search bar terpadu bergaya frosted glass */}
            <form
              onSubmit={handleSearch}
              className="mt-9 max-w-2xl mx-auto bg-white/[0.08] border border-white/15 backdrop-blur-md p-2 rounded-2xl shadow-2xl"
            >
              <div className="bg-white rounded-xl p-1.5 flex items-center gap-2">
                <HiMagnifyingGlass className="w-5 h-5 text-gray-400 ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari judul buku atau nama penulis..."
                  className="flex-1 bg-transparent text-gray-800 placeholder:text-gray-400 text-sm py-2 px-1 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  Cari <HiArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Pintasan kategori cepat di bawah input */}
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 pt-2.5 pb-1 px-2 text-xs text-slate-300/85">
                  <span className="text-slate-400 text-[11px]">Populer:</span>
                  {categories.slice(0, 5).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/katalog?category=${cat.id}`}
                      className="px-2.5 py-0.5 rounded-full bg-white/[0.07] hover:bg-yellow-400/20 hover:text-yellow-200 transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </form>

            {/* Tombol aksi ringkas & sesuai status login */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/katalog"
                className="inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-[#1a0f2e] font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-yellow-400/15 transition-all hover:-translate-y-0.5"
              >
                <HiBookOpen className="w-4 h-4" />
                Jelajahi Katalog
              </Link>

              {!isAuthenticated ? (
                <Link
                  to="/daftar"
                  className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all hover:-translate-y-0.5"
                >
                  <HiUserPlus className="w-4 h-4" />
                  Daftar Anggota
                </Link>
              ) : user?.role === 'admin' ? (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all hover:-translate-y-0.5"
                >
                  <HiSquares2X2 className="w-4 h-4" />
                  Buka Dasbor Admin
                </Link>
              ) : (
                <Link
                  to="/riwayat"
                  className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all hover:-translate-y-0.5"
                >
                  <HiClock className="w-4 h-4" />
                  Riwayat Peminjaman
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ BAGIAN BAWAH: Krem + Pastel Floating Shapes (Selalu Kembali ke Posisi Fiks) ═══ */}
      <div className="relative overflow-hidden bg-cream pt-14 pb-24">
        <PastelFloatingShapes shapeCount={16} repelRadius={175} maxPush={78} showBottomBars />

        {/* Kategori Buku */}
        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-1">
                  Eksplorasi
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1a0f2e]">
                  Kategori Buku
                </h2>
              </div>
              <Link
                to="/katalog"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Lihat Semua Katalog →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/katalog?category=${cat.id}`}
                  className="group bg-white/90 backdrop-blur-xs hover:bg-white border border-gray-200/90 hover:border-violet-300 rounded-xl px-4 py-3.5 flex items-center justify-between gap-2 transition-all hover:-translate-y-0.5 shadow-xs hover:shadow-md"
                >
                  <span className="text-sm font-semibold text-gray-800 group-hover:text-primary transition-colors truncate">
                    {cat.name}
                  </span>
                  <span className="text-xs font-medium text-gray-500 bg-cream px-2.5 py-0.5 rounded-full shrink-0">
                    {cat.bookCount ?? 0} buku
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Koleksi Pilihan */}
        <section id="koleksi" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-1">
                Koleksi
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1a0f2e]">
                Koleksi Pilihan
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Buku-buku terbaru yang tersedia untuk dibaca dan dipinjam
              </p>
            </div>
            <Link
              to="/katalog"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>

          {error ? (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-6 text-center">
              {error}
            </div>
          ) : loading ? (
            <p className="text-sm text-gray-500">Memuat koleksi buku...</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {books.map((book, i) => (
                <Reveal key={book.id} delay={i * 40}>
                  <BookCard book={book} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Beranda