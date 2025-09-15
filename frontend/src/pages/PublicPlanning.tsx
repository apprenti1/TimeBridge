import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import Navbar from '../components/Navbar'
import RequestModal from '../components/modals/RequestModal'
import { API_BASE_URL } from '../config/api'
import { 
  lockClosedOutline, 
  lockOpenOutline, 
  lockClosed,
  chevronBack,
  chevronForward,
  add
} from 'ionicons/icons'

// Déclaration des types pour les web components ion-icon
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'ion-icon': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        icon?: any
        name?: string
      }
    }
  }
}

// Fonction utilitaire pour obtenir les dates de la semaine
const getCurrentWeekDates = () => {
  const today = new Date()
  const currentDay = today.getDay() // 0 = dimanche, 1 = lundi, etc.
  const monday = new Date(today)
  monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1))
  
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  
  return { monday, sunday, today }
}

// Fonction pour formater les dates
const formatDate = (date: Date) => {
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatWeekRange = (monday: Date, sunday: Date) => {
  const startDay = monday.getDate()
  const endDay = sunday.getDate()
  const month = monday.toLocaleDateString('fr-FR', { month: 'long' })
  const year = monday.getFullYear()
  
  return `Semaine du ${startDay} - ${endDay} ${month} ${year}`
}

const getCurrentDayName = (date: Date) => {
  return date.toLocaleDateString('fr-FR', { 
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
}

const formatMobileDay = (date: Date) => {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
}

interface TimeSlot {
  id: string
  title: string
  description?: string
  emoji: string
  color: string
  startTime: string
  endTime: string
  allowJoin: boolean
  maxParticipants?: number
  currentParticipants: number
  isLocked: boolean
  user: {
    id: string
    firstName: string
    lastName: string
  }
  requests: any[]
}

interface SlotRequest {
  id: string
  title: string
  description?: string
  emoji: string
  color: string
  requestedStartTime: string
  requestedEndTime: string
  status: 'pending' | 'approved' | 'rejected'
  requesterName: string
  createdAt: string
}

interface Owner {
  firstName: string
  lastName: string
  avatar?: string
}

interface PlanningData {
  owner: Owner
  timeSlots: TimeSlot[]
}

// Fonction pour générer des données mock dynamiques
const generateMockTimeSlots = (monday: Date): TimeSlot[] => {
  const mockSlots: TimeSlot[] = []
  
  // Mardi 10h - Mock slot
  const tuesdaySlot = new Date(monday)
  tuesdaySlot.setDate(monday.getDate() + 1)
  tuesdaySlot.setHours(10, 0, 0, 0)
  const tuesdayEnd = new Date(tuesdaySlot)
  tuesdayEnd.setHours(12, 0, 0, 0)
  
  mockSlots.push({
    id: 'mock-1',
    title: 'Réunion projet Alpha',
    description: 'Discussion sur les objectifs<br/>et la planification',
    emoji: '💼',
    color: '#10B981',
    startTime: tuesdaySlot.toISOString(),
    endTime: tuesdayEnd.toISOString(),
    allowJoin: true,
    currentParticipants: 3,
    isLocked: false,
    user: { id: '1', firstName: 'John', lastName: 'Doe' },
    requests: []
  })

  // Jeudi 14h - Mock slot
  const thursdaySlot = new Date(monday)
  thursdaySlot.setDate(monday.getDate() + 3)
  thursdaySlot.setHours(14, 30, 0, 0)
  const thursdayEnd = new Date(thursdaySlot)
  thursdayEnd.setHours(16, 0, 0, 0)
  
  mockSlots.push({
    id: 'mock-2',
    title: 'Session brainstorming',
    emoji: '💡',
    color: '#8B5CF6',
    startTime: thursdaySlot.toISOString(),
    endTime: thursdayEnd.toISOString(),
    allowJoin: true,
    currentParticipants: 2,
    isLocked: false,
    user: { id: '1', firstName: 'John', lastName: 'Doe' },
    requests: []
  })

  // Vendredi 9h - Mock slot
  const fridaySlot = new Date(monday)
  fridaySlot.setDate(monday.getDate() + 4)
  fridaySlot.setHours(9, 0, 0, 0)
  const fridayEnd = new Date(fridaySlot)
  fridayEnd.setHours(10, 30, 0, 0)
  
  mockSlots.push({
    id: 'mock-3',
    title: 'Point équipe',
    emoji: '👥',
    color: '#EF4444',
    startTime: fridaySlot.toISOString(),
    endTime: fridayEnd.toISOString(),
    allowJoin: false,
    currentParticipants: 8,
    isLocked: false,
    user: { id: '1', firstName: 'John', lastName: 'Doe' },
    requests: []
  })

  // Mercredi 10h - Mock slot
  const wednesdaySlot = new Date(monday)
  wednesdaySlot.setDate(monday.getDate() + 2)
  wednesdaySlot.setHours(10, 0, 0, 0)
  const wednesdayEnd = new Date(wednesdaySlot)
  wednesdayEnd.setHours(11, 0, 0, 0)
  
  mockSlots.push({
    id: 'mock-4',
    title: 'Formation interne',
    emoji: '📖',
    color: '#F59E0B',
    startTime: wednesdaySlot.toISOString(),
    endTime: wednesdayEnd.toISOString(),
    allowJoin: true,
    currentParticipants: 5,
    isLocked: false,
    user: { id: '1', firstName: 'John', lastName: 'Doe' },
    requests: []
  })
  
  return mockSlots
}

// Fonction pour générer des demandes mock dynamiques
const generateMockSlotRequests = (monday: Date): SlotRequest[] => {
  const mockRequests: SlotRequest[] = []
  
  // Mercredi 9h - Demande Formation
  const wednesdayRequest = new Date(monday)
  wednesdayRequest.setDate(monday.getDate() + 2)
  wednesdayRequest.setHours(9, 0, 0, 0)
  const wednesdayEnd = new Date(wednesdayRequest)
  wednesdayEnd.setHours(11, 0, 0, 0)
  
  mockRequests.push({
    id: 'req-1',
    title: 'Formation',
    emoji: '📚',
    color: '#F59E0B',
    requestedStartTime: wednesdayRequest.toISOString(),
    requestedEndTime: wednesdayEnd.toISOString(),
    status: 'pending',
    requesterName: 'Anonyme',
    createdAt: new Date().toISOString()
  })
  
  // Samedi 14h - Demande Réunion
  const saturdayRequest = new Date(monday)
  saturdayRequest.setDate(monday.getDate() + 5)
  saturdayRequest.setHours(14, 30, 0, 0)
  const saturdayEnd = new Date(saturdayRequest)
  saturdayEnd.setHours(16, 0, 0, 0)
  
  mockRequests.push({
    id: 'req-2',
    title: 'Réunion équipe projet',
    emoji: '👥',
    color: '#3B82F6',
    requestedStartTime: saturdayRequest.toISOString(),
    requestedEndTime: saturdayEnd.toISOString(),
    status: 'pending',
    requesterName: 'Marie Dupont',
    createdAt: new Date().toISOString()
  })
  
  return mockRequests
}

const PublicPlanning = () => {
  const { token } = useParams<{ token: string }>()
  const [planningData, setPlanningData] = useState<PlanningData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  
  // États identiques au Dashboard
  const [lockedDays, setLockedDays] = useState(['mardi'])
  const [weekLocked, setWeekLocked] = useState(false)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [selectedWeekOffset, setSelectedWeekOffset] = useState(0) // 0 = semaine actuelle, -1 = semaine précédente, +1 = semaine suivante
  
  // Fonction pour obtenir les dates de la semaine sélectionnée
  const getSelectedWeekDates = () => {
    const today = new Date()
    const currentDay = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1))
    
    // Ajouter l'offset de semaine
    monday.setDate(monday.getDate() + (selectedWeekOffset * 7))
    
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    
    return { monday, sunday, today }
  }

  const { monday, sunday, today } = getSelectedWeekDates()
  const weekTitle = formatWeekRange(monday, sunday)
  const currentDayTitle = getCurrentDayName(today)

  // Générer les dates de la semaine
  const weekDays = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    weekDays.push(date)
  }

  const dayNames = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
  const timeSlots: TimeSlot[] = planningData?.timeSlots || []
  const slotRequests: SlotRequest[] = [] // Pas de demandes dans l'API publique pour l'instant

  useEffect(() => {
    const fetchPlanning = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/planning/${token}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Erreur lors du chargement du planning')
        }

        setPlanningData(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    if (token) {
      fetchPlanning()
    }
  }, [token])

  // Navigation entre semaines - identique au Dashboard
  const goToPreviousWeek = () => {
    setSelectedWeekOffset(prev => prev - 1)
  }

  const goToNextWeek = () => {
    setSelectedWeekOffset(prev => prev + 1)
  }

  const goToCurrentWeek = () => {
    setSelectedWeekOffset(0)
  }

  const toggleDayLock = (dayName: string) => {
    setLockedDays(prev => 
      prev.includes(dayName) 
        ? prev.filter(d => d !== dayName)
        : [...prev, dayName]
    )
  }

  // Obtenir les créneaux pour un jour spécifique (mobile)
  const getTimeSlotsForDay = (date: Date) => {
    const dayStart = new Date(date)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(date)
    dayEnd.setHours(23, 59, 59, 999)
    
    // Combiner les vraies données et les mock
    const mockSlots = generateMockTimeSlots(monday)
    const allSlots = [...timeSlots, ...mockSlots]
    
    return allSlots.filter(slot => {
      const slotDate = new Date(slot.startTime)
      return slotDate >= dayStart && slotDate <= dayEnd
    })
  }

  // Fonction pour formater l'heure
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Formater les jours pour desktop
  const formatDesktopDay = (date: Date) => {
    const day = date.toLocaleDateString('fr-FR', { weekday: 'short' })
    const dayNumber = date.getDate()
    return `${day.charAt(0).toUpperCase() + day.slice(1)} ${dayNumber}`
  }

  // Fonctions utilitaires pour la grille desktop
  const generateTimeSlots = () => {
    // Récupérer tous les créneaux de la semaine (vraies données + mock)
    const mockSlots = generateMockTimeSlots(monday)
    const allSlots = [...timeSlots, ...mockSlots]
    
    // Récupérer toutes les demandes de la semaine (vraies données + mock)
    const mockRequests = generateMockSlotRequests(monday)
    const allRequests = [...slotRequests, ...mockRequests]
    
    // Extraire toutes les heures de début uniques
    const startHours = new Set<string>()
    
    // Heures des créneaux
    allSlots.forEach(slot => {
      const slotDate = new Date(slot.startTime)
      // Vérifier si le créneau est dans la semaine actuelle
      const weekStart = new Date(monday)
      const weekEnd = new Date(monday)
      weekEnd.setDate(monday.getDate() + 6)
      
      if (slotDate >= weekStart && slotDate <= weekEnd) {
        const hour = slotDate.getHours()
        const minute = slotDate.getMinutes()
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        startHours.add(timeString)
      }
    })
    
    // Heures des demandes
    allRequests.forEach(request => {
      const requestDate = new Date(request.requestedStartTime)
      const weekStart = new Date(monday)
      const weekEnd = new Date(monday)
      weekEnd.setDate(monday.getDate() + 6)
      
      if (requestDate >= weekStart && requestDate <= weekEnd) {
        const hour = requestDate.getHours()
        const minute = requestDate.getMinutes()
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        startHours.add(timeString)
      }
    })
    
    return Array.from(startHours).sort()
  }

  const getTimeSlotsForDesktopDay = (dayIndex: number) => {
    const targetDate = new Date(monday)
    targetDate.setDate(monday.getDate() + dayIndex)
    
    // Combiner les vraies données et les mock pour la desktop
    const mockSlots = generateMockTimeSlots(monday)
    const allSlots = [...timeSlots, ...mockSlots]
    
    return allSlots.filter(slot => {
      const slotDate = new Date(slot.startTime)
      return slotDate.toDateString() === targetDate.toDateString()
    }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
  }

  const getSlotForTimeAndDay = (timeString: string, dayIndex: number) => {
    const daySlots = getTimeSlotsForDesktopDay(dayIndex)
    return daySlots.find(slot => {
      const slotDate = new Date(slot.startTime)
      const slotTime = `${slotDate.getHours().toString().padStart(2, '0')}:${slotDate.getMinutes().toString().padStart(2, '0')}`
      return slotTime === timeString
    })
  }

  const getRequestsForTimeAndDay = (timeString: string, dayIndex: number) => {
    const targetDate = new Date(monday)
    targetDate.setDate(monday.getDate() + dayIndex)
    
    // Combiner les vraies données et les mock
    const mockRequests = generateMockSlotRequests(monday)
    const allRequests = [...slotRequests, ...mockRequests]
    
    return allRequests.filter(request => {
      const requestDate = new Date(request.requestedStartTime)
      const requestTime = `${requestDate.getHours().toString().padStart(2, '0')}:${requestDate.getMinutes().toString().padStart(2, '0')}`
      return requestDate.toDateString() === targetDate.toDateString() && 
             requestTime === timeString && 
             request.status === 'pending'
    })
  }

  const renderTimeSlot = (slot: TimeSlot, dayName: string) => {
    const duration = (new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) / (1000 * 60 * 60)
    const isLocked = lockedDays.includes(dayName)
    
    return (
      <div 
        key={slot.id}
        className="text-white p-2 rounded time-slot overflow-hidden"
        style={{ 
          backgroundColor: slot.color
        }}
      >
        <div className="flex items-center gap-1">
          <span className="text-sm">{slot.emoji}</span>
          <div>
            <div className="text-xs font-medium">{slot.title}</div>
            <div className="text-xs opacity-75">
              {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
            </div>
            {slot.description && (
              <div 
                className="text-xs opacity-75 mt-1" 
                dangerouslySetInnerHTML={{ __html: slot.description }}
              />
            )}
            {slot.requests.length > 0 && (
              <div className="text-xs opacity-75">
                {slot.requests.length} demande(s)
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  const renderSlotRequest = (request: SlotRequest) => {
    const hexToRgba = (hex: string, alpha: number) => {
      if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) {
        return `rgba(59, 130, 246, ${alpha})` // Couleur par défaut bleue
      }
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      return `rgba(${r}, ${g}, ${b}, ${alpha})`
    }

    return (
      <div 
        key={request.id}
        className="text-white p-2 rounded border-2 border-dashed overflow-hidden"
        style={{ 
          backgroundColor: hexToRgba(request.color, 0.5),
          borderColor: request.color || '#3B82F6'
        }}
      >
        <div className="flex items-center gap-1">
          <span className="text-sm">{request.emoji}</span>
          <div>
            <div className="text-xs font-medium">Demande: {request.title}</div>
            <div className="text-xs opacity-75">
              {formatTime(request.requestedStartTime)} - {formatTime(request.requestedEndTime)}
            </div>
            {request.description && (
              <div 
                className="text-xs opacity-75 mt-1" 
                dangerouslySetInnerHTML={{ __html: request.description }}
              />
            )}
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
          <span className="text-gray-600 dark:text-gray-400">Chargement du planning...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md">
            <h2 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
              Planning non accessible
            </h2>
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!planningData) {
    return null
  }

  return (
    <>
      <Navbar 
        onAddClick={() => setShowRequestModal(true)}
      />
      <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 pt-16 md:pt-0">
        {/* Planning Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
          {/* Navigation semaine */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 md:p-6 mb-4 md:mb-6">
            <div className="flex items-center justify-between">
              <button 
                onClick={goToPreviousWeek}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                title="Semaine précédente"
              >
                <ion-icon icon={chevronBack} className="text-xl text-gray-600 dark:text-gray-400"></ion-icon>
              </button>
              
              <div className="text-center">
                <button 
                  onClick={goToCurrentWeek}
                  className="hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition p-2"
                  title="Retour à la semaine actuelle"
                >
                  <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                    {weekTitle}
                  </h2>
                  {selectedWeekOffset !== 0 && (
                    <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                      Cliquer pour revenir à aujourd'hui
                    </div>
                  )}
                </button>
              </div>
              
              <button 
                onClick={goToNextWeek}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                title="Semaine suivante"
              >
                <ion-icon icon={chevronForward} className="text-xl text-gray-600 dark:text-gray-400"></ion-icon>
              </button>
            </div>
          </div>

          {/* Planning Mobile */}
          <div className="block md:hidden space-y-4 pb-40">
            {weekDays.map((date, index) => {
              const dayName = dayNames[index]
              const formattedDay = formatMobileDay(date)
              const dayTimeSlots = getTimeSlotsForDay(date)
              
              return (
                <div key={dayName} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{formattedDay}</h3>
                  </div>
                  
                  <div className="space-y-2">
                    {/* Affichage des créneaux réels */}
                    {dayTimeSlots.map((slot) => (
                      <div 
                        key={slot.id}
                        className="text-white p-3 rounded time-slot"
                        style={{ backgroundColor: slot.color }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{slot.emoji}</span>
                          <div>
                            <div className="text-sm font-medium">{slot.title}</div>
                            <div className="text-xs opacity-75">
                              {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                            </div>
                            {slot.description && (
                              <div 
                                className="text-xs opacity-75 mt-1" 
                                dangerouslySetInnerHTML={{ __html: slot.description }}
                              />
                            )}
                            {slot.requests.length > 0 && (
                              <div className="text-xs opacity-75">
                                {slot.requests.length} demande(s)
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {/* Affichage "Aucun créneau" si pas de créneaux */}
                    {dayTimeSlots.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <div className="text-4xl mb-2">📅</div>
                        <p className="text-sm">Aucun créneau prévu</p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Grille du planning Desktop */}
          <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
            <div className="grid grid-cols-8 gap-0">
              {/* En-tête des jours */}
              <div className="bg-gray-100 dark:bg-gray-700 p-4 border-b border-gray-200 dark:border-gray-600 font-medium text-gray-700 dark:text-gray-300">Heures</div>
              {weekDays.map((date, index) => {
                const dayKey = dayNames[index]
                const formattedDay = formatDesktopDay(date)
                return (
                  <div key={dayKey} className="bg-gray-100 dark:bg-gray-700 p-4 border-b border-l border-gray-200 dark:border-gray-600 text-center">
                    <div className="font-medium text-gray-700 dark:text-gray-300">{formattedDay}</div>
                  </div>
                )
              })}

              {/* Lignes d'heures dynamiques */}
              {generateTimeSlots().map((timeString) => (
                <React.Fragment key={timeString}>
                  {/* Colonne d'heure */}
                  <div className="p-4 border-b border-gray-200 dark:border-gray-600 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700">
                    {timeString}
                  </div>
                  
                  {/* Cellules pour chaque jour */}
                  {weekDays.map((date, dayIndex) => {
                    const dayKey = dayNames[dayIndex]
                    const slot = getSlotForTimeAndDay(timeString, dayIndex)
                    const requests = getRequestsForTimeAndDay(timeString, dayIndex)
                    const isLocked = lockedDays.includes(dayKey)
                    
                    return (
                      <div 
                        key={`${timeString}-${dayIndex}`}
                        className={`p-2 border-b border-l border-gray-200 dark:border-gray-600 min-h-[60px] ${isLocked ? 'locked-day' : 'bg-white dark:bg-gray-800'}`}
                      >
                        {slot && renderTimeSlot(slot, dayKey)}
                        
                        {/* Demandes en attente dynamiques */}
                        {!slot && requests.map(request => renderSlotRequest(request))}
                      </div>
                    )
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Boutons flottants pour mobile */}
          <div className="fixed bottom-6 right-6 flex flex-col space-y-3 md:hidden">
            <button onClick={() => setShowRequestModal(true)} className="bg-green-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-green-700 transition flex items-center justify-center">
              <ion-icon icon={add} className="text-2xl"></ion-icon>
            </button>
          </div>
        </div>
      </div>

      {/* Modales */}
      <RequestModal 
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        token={token}
      />
    </>
  )
}

export default PublicPlanning