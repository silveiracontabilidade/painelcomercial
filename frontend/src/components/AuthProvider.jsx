import { createContext, useContext, useEffect, useState } from 'react'
import { api, clearTokens, getStoredTokens, setTokens } from '../api/axios'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [tokens, setTokensState] = useState(getStoredTokens())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (tokens?.access) {
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [tokens?.access])

  const fetchUser = async () => {
    try {
      const { data } = await api.get('/me/')
      setUser(data)
      setError(null)
    } catch (err) {
      logout()
      setError('Sessão expirada, faça login novamente.')
    } finally {
      setLoading(false)
    }
  }

  const login = async ({ username, password }) => {
    const { data } = await api.post('/token/', { username, password })
    setTokens(data)
    setTokensState(data)
    await fetchUser()
  }

  const logout = () => {
    clearTokens()
    setTokensState(null)
    setUser(null)
  }

  const value = {
    user,
    tokens,
    loading,
    error,
    login,
    logout,
    refreshUser: fetchUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
