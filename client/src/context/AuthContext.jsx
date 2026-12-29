
import { useEffect, useState } from 'react'
import api from '../services/api'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem('eventaura-token'))
  )

  // Restore the user's session when the app opens.
  useEffect(() => {
    const token = localStorage.getItem('eventaura-token')

    if (!token) return

    const verifyUser = async () => {
      try {
        const response = await api.get('/auth/me')
        setUser(response.data.user)
      } catch (error) {
        console.error('Session verification failed:', error)
        localStorage.removeItem('eventaura-token')
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }

    verifyUser()
  }, [])

  // Login
  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials)

    localStorage.setItem('eventaura-token', response.data.token)
    setUser(response.data.user)

    return response.data.user
  }

  // Customer registration
  const register = async (userData) => {
    const response = await api.post('/auth/register', userData)

    localStorage.setItem('eventaura-token', response.data.token)
    setUser(response.data.user)

    return response.data.user
  }

  // Logout
  const logout = () => {
    localStorage.removeItem('eventaura-token')
    setUser(null)
  }

  const value = {
    user,
    authLoading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
