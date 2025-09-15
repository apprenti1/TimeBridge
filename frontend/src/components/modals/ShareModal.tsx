import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../../contexts/AuthContext'
import QRCode from 'qrcode'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
}

const ShareModal = ({ isOpen, onClose }: ShareModalProps) => {
  const { user } = useAuth()
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  
  // Construire l'URL de partage avec le shareToken de l'utilisateur
  const shareUrl = user?.shareToken ? `${window.location.origin}/planning/${user.shareToken}` : ''

  // Générer le QR Code quand la modal s'ouvre
  useEffect(() => {
    if (isOpen && shareUrl) {
      QRCode.toDataURL(shareUrl, {
        width: 128,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
      .then(url => setQrCodeUrl(url))
      .catch(err => console.error('Erreur génération QR Code:', err))
    }
  }, [isOpen, shareUrl])

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Lien copié dans le presse-papier!')
    } catch (err) {
      toast.error('Erreur lors de la copie')
      console.error('Erreur lors de la copie:', err)
    }
  }

  const handleTelegramShare = () => {
    const text = encodeURIComponent(`Voici mon planning TimeBridge : ${shareUrl}`)
    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${text}`)
  }

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`Voici mon planning TimeBridge : ${shareUrl}`)
    window.open(`https://wa.me/?text=${text}`)
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Mon planning TimeBridge',
          text: 'Consultez mon planning disponible',
          url: shareUrl
        })
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          toast.error('Erreur lors du partage')
        }
      }
    } else {
      toast.info('Fonctionnalité de partage non disponible sur ce navigateur')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 modal-backdrop z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Partager mon planning</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
            <ion-icon name="close" className="text-xl text-gray-500 dark:text-gray-400"></ion-icon>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Lien de partage</label>
            <div className="flex">
              <input 
                type="text" 
                value={shareUrl} 
                readOnly 
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-l-lg bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 min-w-0"
              />
              <button 
                onClick={handleCopyUrl}
                className="px-4 py-3 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition"
              >
                <ion-icon name="copy"></ion-icon>
              </button>
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Ou partagez via QR Code</p>
            <div className="bg-gray-100 dark:bg-gray-700 w-32 h-32 mx-auto rounded-lg flex items-center justify-center p-2">
              {qrCodeUrl ? (
                <img src={qrCodeUrl} alt="QR Code" className="w-full h-full object-contain rounded" />
              ) : (
                <ion-icon name="qr-code" className="text-4xl text-gray-500 dark:text-gray-400"></ion-icon>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex space-x-2">
              <button 
                onClick={handleTelegramShare}
                className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition flex items-center justify-center"
              >
                <ion-icon name="send" className="mr-2"></ion-icon>
                Telegram
              </button>
              <button 
                onClick={handleWhatsAppShare}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center justify-center"
              >
                <ion-icon name="logo-whatsapp" className="mr-2"></ion-icon>
                WhatsApp
              </button>
            </div>
            
            {/* Bouton autre avec partage natif */}
            <button 
              onClick={handleNativeShare}
              className="w-full bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition flex items-center justify-center"
            >
              <ion-icon name="share-outline" className="mr-2"></ion-icon>
              Autre
            </button>
          </div>
        </div>

        <div className="flex space-x-3 pt-6">
          <button onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}

export default ShareModal