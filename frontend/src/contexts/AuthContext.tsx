import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  shareToken?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>
  logout: () => void
  updateUser: (userData: User) => void
  isLoading: boolean
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  // Vérifier l'authentification au chargement et périodiquement
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('token') || sessionStorage.getItem('token')
      
      if (savedToken) {
        try {
          const url = `${API_BASE_URL}/auth/profile`;
          console.log('🔍 AuthContext - Appel API vers:', url);
          const response = await fetch(url, {
            headers: {
              'Authorization': `Bearer ${savedToken}`,
              'ngrok-skip-browser-warning': 'true'
            }
          })
          
          console.log('🔍 Réponse API:', {
            url: url,
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries())
          })
          
          if (response.ok) {
            const userData = await response.json()
            setToken(savedToken)
            setUser(userData)
          } else {
            // Token invalide, nettoyer
            console.log('🔍 Réponse non-OK, contenu:', await response.text())
            clearAuth()
          }
        } catch (error) {
          console.error('🔍 Erreur lors de la vérification du token:', error)
          clearAuth()
        }
      }
      
      setIsLoading(false)
    }

    initAuth()

    // Vérifier périodiquement la validité du token (toutes les 15 minutes)
    const tokenCheckInterval = setInterval(async () => {
      const currentToken = localStorage.getItem('token') || sessionStorage.getItem('token')
      
      if (currentToken && token) {
        try {
          const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${currentToken}`
            }
          })
          
          if (!response.ok) {
            clearAuth()
          }
        } catch (error) {
          console.error('Erreur lors de la vérification périodique du token:', error)
          clearAuth()
        }
      }
    }, 15 * 60 * 1000) // 15 minutes

    return () => {
      clearInterval(tokenCheckInterval)
    }
  }, [token])

  const clearAuth = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('rememberMe')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    setUser(null)
    setToken(null)
  }

  const login = async (email: string, password: string, rememberMe = false) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur de connexion')
      }

      const { access_token, user: userData } = data

      // Sauvegarder selon le choix "se souvenir de moi"
      if (rememberMe) {
        localStorage.setItem('token', access_token)
        localStorage.setItem('user', JSON.stringify(userData))
        localStorage.setItem('rememberMe', 'true')
      } else {
        sessionStorage.setItem('token', access_token)
        sessionStorage.setItem('user', JSON.stringify(userData))
      }

      setToken(access_token)
      setUser(userData)
      navigate('/dashboard')
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    clearAuth()
    navigate('/login')
  }

  const updateUser = (userData: User) => {
    setUser(userData)
    // Mettre à jour aussi le localStorage/sessionStorage
    const rememberMe = localStorage.getItem('rememberMe') === 'true'
    if (rememberMe) {
      localStorage.setItem('user', JSON.stringify(userData))
    } else {
      sessionStorage.setItem('user', JSON.stringify(userData))
    }
  }

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    updateUser,
    isLoading,
    isAuthenticated: !!token && !!user
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}