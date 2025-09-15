import { useState } from 'react'
import { toast } from 'react-toastify'

interface AvatarUploadProps {
  currentImage?: string | null
  onImageChange: (file: File | null, previewUrl: string | null) => void
  className?: string
  size?: 'small' | 'large'
}

const AvatarUpload = ({ currentImage, onImageChange, className = '', size = 'small' }: AvatarUploadProps) => {
  const [previewImage, setPreviewImage] = useState<string | null>(currentImage || null)

  const processImage = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      
      img.onload = () => {
        // Définir les dimensions du canvas
        canvas.width = 512
        canvas.height = 512
        
        // Calculer les dimensions pour un crop carré centré
        const size = Math.min(img.width, img.height)
        const x = (img.width - size) / 2
        const y = (img.height - size) / 2
        
        // Dessiner l'image recadrée et redimensionnée
        ctx?.drawImage(img, x, y, size, size, 0, 0, 512, 512)
        
        // Convertir en blob
        canvas.toBlob((blob) => {
          if (blob) {
            const processedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            })
            resolve(processedFile)
          } else {
            reject(new Error('Erreur lors du traitement de l\'image'))
          }
        }, 'image/jpeg', 0.9)
      }
      
      img.onerror = () => {
        reject(new Error('Erreur lors du chargement de l\'image'))
      }
      
      img.src = URL.createObjectURL(file)
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        const processedFile = await processImage(file)
        
        const reader = new FileReader()
        reader.onload = (e) => {
          const result = e.target?.result as string
          setPreviewImage(result)
          onImageChange(processedFile, result)
        }
        reader.readAsDataURL(processedFile)
      } catch (error) {
        toast.error('Erreur lors du traitement de l\'image')
      }
    }
  }

  const sizeClasses = {
    small: 'w-24 h-24',
    large: 'w-24 h-24 md:w-32 md:h-32'
  }

  const iconClasses = {
    small: 'w-8 h-8',
    large: 'w-8 h-8 md:w-10 md:h-10'
  }

  return (
    <div className={`text-center ${className}`}>
      <div className="relative inline-block">
        <div 
          className={`${sizeClasses[size]} bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-600 transition overflow-hidden`}
          onClick={() => document.getElementById('avatar-upload')?.click()}
        >
          {previewImage ? (
            <img src={previewImage} alt="Avatar" className="w-full h-full object-cover rounded-full" />
          ) : (
            <ion-icon name="camera" className="text-3xl text-gray-500 dark:text-gray-400"></ion-icon>
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
          id="avatar-upload"
        />
        <label
          htmlFor="avatar-upload"
          className={`absolute bottom-4 right-1 bg-blue-600 text-white ${iconClasses[size]} rounded-full flex items-center justify-center hover:bg-blue-700 transition cursor-pointer`}
        >
          <ion-icon name={previewImage ? "camera" : "add"} className="text-lg"></ion-icon>
        </label>
      </div>
    </div>
  )
}

export default AvatarUpload