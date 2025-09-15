import { useAuth } from '../contexts/AuthContext'
import { useCallback } from 'react'
import { API_BASE_URL } from '../config/api'

export const useApi = () => {
  const { token, logout } = useAuth()

  const apiCall = useCallback(async (
    url: string,
    options: RequestInit = {}
  ): Promise<Response> => {
    const headers = {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...options.headers,
    }

    // Ajouter le token d'authentification si disponible
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    })

    // Si le token a expiré ou est invalide, déconnecter l'utilisateur
    if (response.status === 401) {
      logout()
      throw new Error('Session expirée, veuillez vous reconnecter')
    }

    return response
  }, [token, logout])

  const get = useCallback((url: string) => 
    apiCall(url, { method: 'GET' }), [apiCall])

  const post = useCallback((url: string, data?: any) => 
    apiCall(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }), [apiCall])

  const put = useCallback((url: string, data?: any) => 
    apiCall(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }), [apiCall])

  const del = useCallback((url: string) => 
    apiCall(url, { method: 'DELETE' }), [apiCall])

  return {
    apiCall,
    get,
    post,
    put,
    delete: del,
  }
}