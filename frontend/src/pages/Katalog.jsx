import React, { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories } from '../data/dummyCategories'
import { API_BASE_URL } from '../config/api'
import BookCard from '../components/BookCard'
import Reveal from '../components/Reveal'

const Katalog = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  const selectedCategory = searchParams.get('category') || ''

  useEffect(() => {
    fetch(`${API_BASE_URL}/api_buku.php`)
      .then((res) => {
        if (!res.ok) throw new Error('Gagal mengambil data dari server')
        return res.json()
      })
      .then((data) => {
        const mappedBooks = data.map((item) => ({
          id: Number(item.id),
          title: item.judul,
          author: item.penulis,
          categoryId: Number(item.id_kategori),
          categoryName: item.kategori,
          stock: item.status === 'Tersedia' ? 5 : 0,
          status: item.status,
          sumber_url: item.sumber_url,
        }))
        setBooks(mappedBooks)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error fetch buku:', err)
        setError('Gagal memuat data buku. Pastikan server backend aktif.')
        setLoading(false)
      })
  }, [])

  const handleSearchChange = (e) => {
    const val = e.target.value
    const nextParams = new URLSearchParams(searchParams)
    if (val) nextParams.set('search', val)
    else nextParams.delete('search')
    setSearchParams(nextParams)
  }

  const handleCategoryChange = (e) => {
    const val = e.target.value
    const nextParams = new URLSearchParams(searchParams)
    if (val) nextParams.set('category', val)
    else nextParams.delete('category')
    setSearchParams(nextParams)
  }

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchSearch =
        searchQuery === '' ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase())
      const matchCategory =
        selectedCategory === '' || String(book.categoryId) === String(selectedCategory)
      return matchSearch && matchCategory
    })
  }, [books, searchQuery, selectedCategory])

  const handleOpenBookSource = (e, url) => {
    if (url) {
      e.preventDefault()
      e.stopPropagation()
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="bg-cream min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">Katalog Buku</h1>
            <p className="text-sm text-gray-500 mt-1">Temukan buku yang Anda cari</p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Cari judul atau penulis buku..."
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
            />
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 sm:w-60"
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <p className="text-sm text-gray-500 mt-4 mb-4">
            {loading ? 'Memuat katalog buku...' : `Menampilkan ${filteredBooks.length} buku`}
          </p>
        </Reveal>

        {error ? (
          <div className="text-center py-12 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : loading ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-xl shadow-sm">
            <p className="text-base text-gray-500">Mengambil data dari database...</p>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredBooks.map((book, i) => (
              <Reveal key={book.id} delay={Math.min(i * 30, 300)}>
                <div
                  onClickCapture={(e) => handleOpenBookSource(e, book.sumber_url)}
                  className="cursor-pointer"
                  title={`Buka sumber buku: ${book.title}`}
                >
                  <BookCard book={book} />
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="text-center py-16 bg-white border border-gray-200 rounded-xl shadow-sm">
              <p className="text-base text-gray-500">Buku tidak ditemukan.</p>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  )
}

export default Katalog