import { createContext, useContext, useState, useEffect } from 'react'
import { api, clearSession, getSavedUser, getToken, saveSession } from '../config/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => (getToken() ? getSavedUser() : null))

  // Validasi token ke server saat aplikasi dibuka; keluar otomatis bila token tidak berlaku.
  useEffect(() => {
    if (!getToken()) return
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data)
        localStorage.setItem('user', JSON.stringify(res.data))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener('auth:expired', onExpired)
    return () => window.removeEventListener('auth:expired', onExpired)
  }, [])

  const authenticate = async (path, payload) => {
    try {
      const res = await api.post(path, payload)
      saveSession(res.data.token, res.data.user)
      setUser(res.data.user)
      return { ok: true }
    } catch (err) {
      return { ok: false, message: err.message }
    }
  }

  const login = (email, password) => authenticate('/auth/login', { email: email.trim(), password })

  const register = (name, email, password) =>
    authenticate('/auth/register', { name: name.trim(), email: email.trim(), password })

  const logout = () => {
    clearSession()
    setUser(null)
  }

  const value = { user, isAuthenticated: !!user, login, register, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
