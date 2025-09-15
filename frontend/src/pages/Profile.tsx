import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../contexts/AuthContext'
import ToggleTheme from '../components/ToggleTheme'
import PasswordField from '../components/PasswordField'
import AvatarUpload from '../components/AvatarUpload'
import { API_BASE_URL } from '../config/api'

const Profile = () => {
  const navigate = useNavigate()
  const { user, logout, updateUser } = useAuth()
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    isPublic: true,
    autoApprove: false,
    emailNotifications: true,
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isRegeneratingToken, setIsRegeneratingToken] = useState(false)
  const [shareToken, setShareToken] = useState(user?.shareToken || '')
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallButton, setShowInstallButton] = useState(false)

  // Mettre à jour le shareToken quand les données utilisateur changent
  useEffect(() => {
    if (user?.shareToken) {
      setShareToken(user.shareToken)
    }
  }, [user?.shareToken])

  // Gérer l'installation PWA
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallButton(true)
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null)
      setShowInstallButton(false)
      toast.success('Application installée avec succès!')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    // Vérifier si l'app est déjà installée
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent)
    
    // Forcer l'affichage du bouton si on est sur HTTPS
    if (window.location.protocol === 'https:' && !isStandalone) {
      setShowInstallButton(true)
    }
    
    // Sur mobile, afficher le bouton même sans service worker pour les instructions manuelles
    if (isMobile && !isStandalone && !showInstallButton) {
      setShowInstallButton(true)
    }
    
    if (isStandalone) {
      setShowInstallButton(false)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [showInstallButton])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleAvatarChange = (file: File | null, previewUrl: string | null) => {
    setAvatarFile(file)
  }

  const handleBack = () => {
    navigate('/dashboard')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice
        
        if (outcome === 'accepted') {
          toast.success('Installation en cours...')
        } else {
          toast.info('Installation annulée')
        }
        
        setDeferredPrompt(null)
        setShowInstallButton(false)
      } catch (error) {
        toast.error('Erreur lors de l\'installation')
      }
    } else {
      // Instructions manuelles pour l'installation
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
      const isAndroid = /Android/i.test(navigator.userAgent)
      
      if (isIOS) {
        toast.info('Sur iOS: Appuyez sur le bouton Partager puis "Ajouter à l\'écran d\'accueil"', {
          autoClose: 8000
        })
      } else if (isAndroid) {
        toast.info('Sur Android: Appuyez sur ⋮ dans le navigateur puis "Ajouter à l\'écran d\'accueil"', {
          autoClose: 8000
        })
      } else {
        toast.error('Installation automatique non disponible')
      }
    }
  }

  const handleRegenerateShareToken = async () => {
    setIsRegeneratingToken(true)

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) {
        throw new Error('Token d\'authentification manquant')
      }

      const response = await fetch(`${API_BASE_URL}/auth/profile/regenerate-share-token`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la régénération du token de partage')
      }

      setShareToken(data.shareToken)
      toast.success('Token de partage régénéré avec succès')

    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsRegeneratingToken(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Validation des mots de passe
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      toast.error('Les nouveaux mots de passe ne correspondent pas')
      setIsLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) {
        throw new Error('Token d\'authentification manquant')
      }

      const formDataToSend = new FormData()
      formDataToSend.append('firstName', formData.firstName)
      formDataToSend.append('lastName', formData.lastName)
      formDataToSend.append('email', formData.email)
      formDataToSend.append('isPublic', formData.isPublic ? 'true' : 'false')
      formDataToSend.append('autoApprove', formData.autoApprove ? 'true' : 'false')
      formDataToSend.append('emailNotifications', formData.emailNotifications ? 'true' : 'false')
      
      if (formData.currentPassword) {
        formDataToSend.append('currentPassword', formData.currentPassword)
      }
      
      if (formData.newPassword) {
        formDataToSend.append('newPassword', formData.newPassword)
      }
      
      if (avatarFile) {
        formDataToSend.append('avatar', avatarFile)
      }

      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formDataToSend,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la mise à jour du profil')
      }

      // Réinitialiser les champs de mot de passe
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }))
      setAvatarFile(null)
      toast.success('Profil mis à jour avec succès')
      
      // Mettre à jour le contexte utilisateur avec les nouvelles données
      updateUser(data)

    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button 
                onClick={handleBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition mr-3"
              >
                <ion-icon name="arrow-back" className="text-xl text-gray-600 dark:text-gray-400"></ion-icon>
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Mon Profil</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <ToggleTheme />
            </div>
          </div>
        </div>
      </header>

      {/* Profile Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8">

          {/* Photo de profil section */}
          <div className="mb-8">
            <AvatarUpload
              currentImage={user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=3b82f6&color=fff`}
              onImageChange={handleAvatarChange}
              size="large"
            />
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-4">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">{user?.email}</p>
            </div>
          </div>

          {/* Formulaire d'édition */}
          <form id="profile-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Prénom</label>
                <input 
                  type="text" 
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nom</label>
                <input 
                  type="text" 
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            {/* Paramètres de partage */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Paramètres de partage</h3>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">URL de partage</label>
                  <div className="flex items-center space-x-3">
                    <input 
                      type="text" 
                      value={shareToken ? `${window.location.origin}/planning/${shareToken}` : ''}
                      readOnly
                      className="flex-1 min-w-0 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (shareToken) {
                          navigator.clipboard.writeText(`${window.location.origin}/planning/${shareToken}`)
                          toast.success('Lien copié dans le presse-papier!')
                        }
                      }}
                      className="px-3 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      title="Copier le lien"
                    >
                      <ion-icon name="copy-outline" class="text-xl"></ion-icon>
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerateShareToken}
                      disabled={isRegeneratingToken}
                      className="px-3 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Réinitialiser le lien"
                    >
                      {isRegeneratingToken ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      ) : (
                        <ion-icon name="refresh-outline" class="text-xl"></ion-icon>
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Partagez cette URL pour permettre à d'autres personnes d'accéder à votre planning public. Réinitialisez le lien pour révoquer tous les accès existants.
                  </p>
                </div>
              </div>
            </div>

            {/* Paramètres de confidentialité */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Paramètres de confidentialité</h3>
              
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Planning public</span>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      name="isPublic"
                      checked={formData.isPublic}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </div>
                </label>
                
                <label className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Autoriser les demandes automatiquement</span>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      name="autoApprove"
                      checked={formData.autoApprove}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </div>
                </label>
                
                <label className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300">Notifications par email</span>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      name="emailNotifications"
                      checked={formData.emailNotifications}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </div>
                </label>
              </div>
            </div>

            {/* Changer mot de passe */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sécurité</h3>
              
              <div className="space-y-4">
                <PasswordField
                  label="Mot de passe actuel"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleInputChange}
                  focusRingColor="focus:ring-2 focus:ring-blue-500"
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <PasswordField
                    label="Nouveau mot de passe"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleInputChange}
                    focusRingColor="focus:ring-2 focus:ring-blue-500"
                  />
                  <PasswordField
                    label="Confirmer"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    focusRingColor="focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Installation de l'application */}
            {showInstallButton && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Application mobile</h3>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-base font-medium text-gray-900 dark:text-white mb-2">
                        Installer l'application sur votre appareil
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                        Accédez rapidement à votre planning depuis l'écran d'accueil de votre téléphone.
                      </p>
                      <button
                        onClick={handleInstallApp}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                      >
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                        Installer l'application
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 pt-6">
              <button 
                type="button" 
                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium"
              >
                Supprimer mon compte
              </button>
              
              <div className="flex space-x-4">
                <button 
                  type="button" 
                  onClick={handleLogout}
                  className="px-6 py-2 border border-red-300 dark:border-red-600 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                >
                  Déconnexion
                </button>
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Sauvegarde...
                    </div>
                  ) : (
                    'Sauvegarder'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Profile