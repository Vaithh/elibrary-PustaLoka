import React, { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-toastify'
import { categories } from '../../data/dummyCategories'
import { API_BASE_URL } from '../../config/api'

const KelolaBuku = () => {
  const [books, setBooks] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    title: '',
    author: '',
    categoryId: 1,
    status: 'Tersedia',
    sumber_url: '',
  })

  const fetchBooks = useCallback(() => {
    setLoading(true)
    fetch(`${API_BASE_URL}/api_buku.php`)
      .then((res) => res.json())
      .then((data) => {
        setBooks(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const resetForm = () => {
    setEditingId(null)
    setForm({ title: '', author: '', categoryId: 1, status: 'Tersedia', sumber_url: '' })
  }

  const handleEditClick = (book) => {
    setEditingId(Number(book.id))
    setForm({
      title: book.judul,
      author: book.penulis,
      categoryId: Number(book.id_kategori),
      status: book.status,
      sumber_url: book.sumber_url,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.author.trim()) {
      return toast.error('Judul dan penulis wajib diisi.')
    }

    const payload = editingId
      ? { action: 'edit', id: editingId, ...form }
      : { action: 'tambah', ...form }

    try {
      const res = await fetch(`${API_BASE_URL}/backend/api_kelola_buku.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success(editingId ? 'Buku berhasil diperbarui!' : 'Buku baru berhasil ditambahkan!')
        resetForm()
        fetchBooks()
      } else {
        toast.error(data.message || 'Gagal menyimpan buku.')
      }
    } catch {
      toast.error('Koneksi ke server gagal.')
    }
  }

  const handleDelete = async (id, judul) => {
    if (!window.confirm(`Hapus buku "${judul}" dari database?`)) return

    try {
      const res = await fetch(`${API_BASE_URL}/backend/api_kelola_buku.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'hapus', id: Number(id) }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success('Buku berhasil dihapus.')
        fetchBooks()
      } else {
        toast.error('Gagal menghapus buku.')
      }
    } catch {
      toast.error('Koneksi ke server gagal.')
    }
  }

  const filtered = books.filter(
    (b) =>
      b.judul.toLowerCase().includes(search.toLowerCase()) ||
      b.penulis.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Kelola Koleksi Buku</h1>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
          <h2 className="font-semibold text-gray-900 mb-4">
            {editingId ? `Edit Buku #${editingId}` : 'Tambah Buku Baru'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Judul Buku"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              required
            />
            <input
              type="text"
              placeholder="Nama Penulis"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              required
            />
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
              className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="Tersedia">Tersedia</option>
              <option value="Dipinjam">Dipinjam</option>
            </select>
            <input
              type="url"
              placeholder="Link Sumber URL (https://...)"
              value={form.sumber_url}
              onChange={(e) => setForm({ ...form, sumber_url: e.target.value })}
              className="border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              required
            />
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
                  <th className="py-3 px-4">Status</th>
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
                      <td className="py-3 px-4 font-medium text-gray-900">{book.judul}</td>
                      <td className="py-3 px-4 text-gray-600">{book.penulis}</td>
                      <td className="py-3 px-4 text-gray-600">{book.kategori}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          book.status === 'Tersedia' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {book.status}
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
                          onClick={() => handleDelete(book.id, book.judul)}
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