import React, { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-toastify'
import { api, fetchAllBooks, fetchCategories } from '../../config/api'

const emptyForm = {
  title: '',
  author: '',
  publisher: '',
  year: new Date().getFullYear(),
  isbn: '',
  categoryId: '',
  stock: 1,
  description: '',
  sourceUrl: '',
}

const KelolaBuku = () => {
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const fetchBooks = useCallback(() => {
    setLoading(true)
    fetchAllBooks()
      .then(setBooks)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchBooks()
    fetchCategories()
      .then((cats) => {
        setCategories(cats)
        setForm((f) => (f.categoryId ? f : { ...f, categoryId: cats[0]?.id ?? '' }))
      })
      .catch((err) => toast.error(err.message))
  }, [fetchBooks])

  const resetForm = () => {
    setEditingId(null)
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? '' })
  }

  const handleEditClick = (book) => {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      year: book.year,
      isbn: book.isbn,
      categoryId: book.categoryId,
      stock: book.stock,
      description: book.description || '',
      sourceUrl: book.sourceUrl || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.author.trim()) {
      return toast.error('Judul dan penulis wajib diisi.')
    }

    const payload = {
      ...form,
      year: Number(form.year),
      stock: Number(form.stock),
      categoryId: Number(form.categoryId),
    }

    try {
      if (editingId) await api.put(`/books/${editingId}`, payload)
      else await api.post('/books', payload)
      toast.success(editingId ? 'Buku berhasil diperbarui!' : 'Buku baru berhasil ditambahkan!')
      resetForm()
      fetchBooks()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Hapus buku "${title}" dari database?`)) return

    try {
      await api.delete(`/books/${id}`)
      toast.success('Buku berhasil dihapus.')
      fetchBooks()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const inputCls = 'border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm'

  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Kelola Koleksi Buku</h1>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
          <h2 className="font-semibold text-gray-900 mb-4">
            {editingId ? `Edit Buku #${editingId}` : 'Tambah Buku Baru'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input type="text" placeholder="Judul Buku" value={form.title} onChange={set('title')} className={inputCls} required />
            <input type="text" placeholder="Nama Penulis" value={form.author} onChange={set('author')} className={inputCls} required />
            <input type="text" placeholder="Penerbit" value={form.publisher} onChange={set('publisher')} className={inputCls} required />
            <input type="text" placeholder="ISBN (mis. 978-979-3062-79-2)" value={form.isbn} onChange={set('isbn')} className={inputCls} required />
            <input type="number" placeholder="Tahun Terbit" value={form.year} onChange={set('year')} className={inputCls} min="1000" required />
            <input type="number" placeholder="Stok" value={form.stock} onChange={set('stock')} className={inputCls} min="0" required />
            <select value={form.categoryId} onChange={set('categoryId')} className={`${inputCls} bg-white`} required>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input type="url" placeholder="Link Sumber (https://...) - opsional" value={form.sourceUrl} onChange={set('sourceUrl')} className={inputCls} />
            <textarea placeholder="Deskripsi (opsional)" value={form.description} onChange={set('description')} className={`${inputCls} sm:col-span-2 lg:col-span-4`} rows={2} />
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer">
              {editingId ? 'Simpan Perubahan' : '+ Tambah Buku'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="border border-gray-300 text-gray-600 px-4 py-2 rounded-xl text-sm cursor-pointer">
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Cari judul atau penulis di tabel..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 border border-gray-300 rounded-xl px-4 py-2 text-sm bg-white"
          />
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Judul</th>
                  <th className="py-3 px-4">Penulis</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Stok</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan="6" className="py-6 text-center text-gray-500">Memuat data...</td></tr>
                ) : (
                  filtered.map((book) => (
                    <tr key={book.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-500">{book.id}</td>
                      <td className="py-3 px-4 font-medium text-gray-900">{book.title}</td>
                      <td className="py-3 px-4 text-gray-600">{book.author}</td>
                      <td className="py-3 px-4 text-gray-600">{book.categoryName}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          book.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {book.stock}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleEditClick(book)}
                          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(book.id, book.title)}
                          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default KelolaBuku