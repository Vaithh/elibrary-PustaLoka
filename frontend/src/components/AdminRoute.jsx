import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, authLoading } = useAuth()

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center text-sm text-gray-500">
        Memeriksa sesi login...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/masuk" replace />
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

export default AdminRoute