import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'

import Beranda from './pages/Beranda'
import Katalog from './pages/Katalog'
import DetailBuku from './pages/DetailBuku'
import Masuk from './pages/Masuk'
import Daftar from './pages/Daftar'
import Profil from './pages/Profil'
import RiwayatPeminjaman from './pages/RiwayatPeminjaman'
import Dasbor from './pages/admin/Dasbor'
import KelolaBuku from './pages/admin/KelolaBuku'
import KelolaPeminjaman from './pages/admin/KelolaPeminjaman'
import NotFound from './pages/NotFound'

function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/katalog" element={<Katalog />} />
          <Route path="/buku/:id" element={<DetailBuku />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/daftar" element={<Daftar />} />
          <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
          <Route
            path="/riwayat"
            element={
              <ProtectedRoute allowedRoles={['member']}>
                <RiwayatPeminjaman />
              </ProtectedRoute>
            }
          />
          <Route path="/admin" element={<AdminRoute><Dasbor /></AdminRoute>} />
          <Route path="/admin/buku" element={<AdminRoute><KelolaBuku /></AdminRoute>} />
          <Route path="/admin/peminjaman" element={<AdminRoute><KelolaPeminjaman /></AdminRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </AuthProvider>
  )
}

export default App