import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, authLoading } = useAuth()

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center text-sm text-gray-500">
        Memeriksa sesi login...
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/masuk" replace />

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/'} replace />
  }

  return children
}

export default ProtectedRoute