import { useState } from 'react'

interface ValidateModalProps {
  isOpen: boolean
  onClose: () => void
}

const ValidateModal = ({ isOpen, onClose }: ValidateModalProps) => {
  const [formData, setFormData] = useState({
    title: 'Formation Excel',
    emoji: '📚',
    color: 'yellow',
    startTime: '09:00',
    endTime: '11:00',
    allowOthers: true
  })

  const colors = [
    { name: 'yellow', class: 'bg-yellow-500', selected: 'border-yellow-500' },
    { name: 'blue', class: 'bg-blue-500', selected: 'border-blue-500' },
    { name: 'green', class: 'bg-green-500', selected: 'border-green-500' },
    { name: 'purple', class: 'bg-purple-500', selected: 'border-purple-500' }
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleColorSelect = (color: string) => {
    setFormData(prev => ({ ...prev, color }))
  }

  const handleValidate = () => {
    console.log('Valider demande:', formData)
    onClose()
  }

  const handleRefuse = () => {
    console.log('Refuser demande')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 modal-backdrop z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Valider la demande anonyme</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
            <ion-icon name="close" className="text-xl text-gray-500 dark:text-gray-400"></ion-icon>
          </button>
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <span className="text-2xl mr-3 mt-1">📚</span>
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-200">Demande anonyme</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-300">Formation Excel</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-300">Mercredi 21 Août • 09:00 - 11:00</p>
            </div>
          </div>
        </div>

        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Modifier le titre</label>
            <input 
              type="text" 
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Emoji</label>
              <input 
                type="text" 
                name="emoji"
                value={formData.emoji}
                onChange={handleInputChange}
                maxLength={2}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Couleur</label>
              <div className="flex space-x-2">
                {colors.map((color) => (
                  <button 
                    key={color.name}
                    type="button" 
                    onClick={() => handleColorSelect(color.name)}
                    className={`w-8 h-8 ${color.class} rounded-full border-2 ${formData.color === color.name ? color.selected : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'}`}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Participants</label>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Autres autorisés</span>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    name="allowOthers"
                    checked={formData.allowOthers}
                    onChange={handleInputChange}
                    className="sr-only peer" 
                    id="participants-toggle"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </div>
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
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={handleRefuse} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
              Refuser
            </button>
            <button type="button" onClick={handleValidate} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
              Valider
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ValidateModal