import { useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import { apiRequest } from '../services/api.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    apiRequest('/auth/me')
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser)
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) setError(requestError)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = async (credentials) => {
    const result = await apiRequest('/auth/login', { method: 'POST', body: credentials })
    setUser(result.user)
    return result.user
  }

  const register = async (details) => {
    const { profilePhoto, ...fields } = details
    const body = new FormData()
    Object.entries(fields).forEach(([key, value]) => body.set(key, String(value)))
    if (profilePhoto) body.set('profilePhoto', profilePhoto)
    const result = await apiRequest('/auth/register', { method: 'POST', body })
    setUser(result.user)
    return result.user
  }

  const logout = async () => {
    await apiRequest('/auth/logout', { method: 'POST' })
    setUser(null)
  }

  const updateProfile = async (profile) => {
    const { profilePhoto, ...fields } = profile
    let body = fields
    if (profilePhoto) {
      body = new FormData()
      Object.entries(fields).forEach(([key, value]) => body.set(key, String(value)))
      body.set('profilePhoto', profilePhoto)
    }
    const result = await apiRequest('/auth/profile', { method: 'PATCH', body })
    setUser(result.user)
    return result.user
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}
