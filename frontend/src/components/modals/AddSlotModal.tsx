import { useState } from 'react'
import { toast } from 'react-toastify'
import { API_BASE_URL } from '../../config/api'

interface AddSlotModalProps {
  isOpen: boolean
  onClose: () => void
  onSlotCreated?: () => void
}

const AddSlotModal = ({ isOpen, onClose, onSlotCreated }: AddSlotModalProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    emoji: '👥',
    color: '#3b82f6',
    startTime: '',
    endTime: '',
    allowOthers: true
  })
  const [isLoading, setIsLoading] = useState(false)
  
  const [showColorPicker, setShowColorPicker] = useState(false)

  const predefinedColors = [
    '#3b82f6', // Blue
    '#10b981', // Emerald  
    '#8b5cf6', // Violet
    '#ef4444', // Red
    '#f59e0b', // Amber
    '#06b6d4', // Cyan
    '#84cc16', // Lime
    '#ec4899', // Pink
    '#6b7280', // Gray
    '#1f2937', // Gray-800
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleColorSelect = (color: string) => {
    setFormData(prev => ({ ...prev, color }))
    setShowColorPicker(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) {
        throw new Error('Token d\'authentification manquant')
      }

      // Combiner date et heures pour créer des DateTime
      const startDateTime = new Date(`${formData.date}T${formData.startTime}:00`)
      const endDateTime = new Date(`${formData.date}T${formData.endTime}:00`)

      // Validation des heures
      if (endDateTime <= startDateTime) {
        throw new Error('L\'heure de fin doit être après l\'heure de début')
      }

      const timeSlotData = {
        title: formData.title,
        description: formData.description.replace(/\n/g, '<br/>'),
        emoji: formData.emoji,
        color: formData.color,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        allowJoin: formData.allowOthers,
      }

      const response = await fetch(`${API_BASE_URL}/time-slots`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(timeSlotData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la création du créneau')
      }

      toast.success('Créneau créé avec succès!')
      
      // Réinitialiser le formulaire
      setFormData({
        title: '',
        description: '',
        date: '',
        emoji: '👥',
        color: '#3b82f6',
        startTime: '',
        endTime: '',
        allowOthers: true
      })
      
      onClose()
      onSlotCreated?.() // Callback pour rafraîchir les données

    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 modal-backdrop z-50 flex items-start md:items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md my-4 md:my-0" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Ajouter un créneau</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
            <ion-icon name="close" className="text-xl text-gray-500 dark:text-gray-400"></ion-icon>
          </button>
        </div>


        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Titre</label>
            <input 
              type="text" 
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white" 
              placeholder="Ex: Réunion équipe"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none" 
              placeholder="Noms / Description"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date</label>
              <input 
                type="date" 
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Emoji</label>
              <input 
                type="text" 
                name="emoji"
                value={formData.emoji}
                onChange={handleInputChange}
                maxLength={2}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center text-lg" 
                placeholder="📅"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Couleur</label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-6 h-6 rounded-full border border-gray-300 dark:border-gray-500"
                      style={{ backgroundColor: formData.color }}
                    />
                    <span className="text-gray-900 dark:text-white">{formData.color}</span>
                  </div>
                  <ion-icon name="chevron-down" className={`text-gray-400 transition-transform ${showColorPicker ? 'rotate-180' : ''}`}></ion-icon>
                </button>
                
                {showColorPicker && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg p-4 z-10 min-w-[280px]">
                    <div className="grid grid-cols-5 gap-2 mb-4">
                      {predefinedColors.map((color) => (
                        <div key={color} className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => handleColorSelect(color)}
                            className="w-8 h-8 rounded-full border-2 hover:scale-110 transition-transform"
                            style={{ 
                              backgroundColor: color,
                              borderColor: formData.color === color ? '#374151' : 'transparent'
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    
                    <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Couleur personnalisée</label>
                      <input
                        type="color"
                        value={formData.color}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, color: e.target.value }))
                          setShowColorPicker(false)
                        }}
                        className="w-full h-8 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Heure début</label>
              <input 
                type="time" 
                name="startTime"
                value={formData.startTime}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Heure fin</label>
              <input 
                type="time" 
                name="endTime"
                value={formData.endTime}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700 dark:text-gray-300">Autoriser les autres à rejoindre ce créneau</span>
            <div className="relative">
              <input 
                type="checkbox" 
                name="allowOthers"
                checked={formData.allowOthers}
                onChange={handleInputChange}
                className="sr-only peer" 
                id="join-toggle"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              Annuler
            </button>
            <button 
              type="submit" 
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Création...
                </div>
              ) : (
                'Ajouter'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddSlotModal