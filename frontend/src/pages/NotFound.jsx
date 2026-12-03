import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <div className="bg-cream min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="font-display text-8xl sm:text-9xl font-bold text-primary/10 select-none">404</div>
        <h1 className="font-display text-2xl font-bold text-gray-900 mt-2">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
          Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl text-sm font-semibold mt-8 transition-all hover:shadow-lg hover:shadow-primary/15"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}

export default NotFound
