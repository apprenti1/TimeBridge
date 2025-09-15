import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import ToggleTheme from './ToggleTheme'

interface NavbarProps {
  onShareClick?: () => void
  onAddClick?: () => void
}

const Navbar = ({ onShareClick, onAddClick }: NavbarProps) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, logout } = useAuth()
  
  const isHomepage = location.pathname === '/'
  const isDashboard = location.pathname === '/dashboard'
  const isPublicPlanning = location.pathname.startsWith('/planning/')

  const handleLogin = () => {
    navigate('/login')
  }

  const handleRegister = () => {
    navigate('/register')
  }

  const handleHome = () => {
    navigate('/')
  }

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm fixed top-0 w-full z-10 md:relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <button onClick={handleHome} className="flex items-center">
              <div className="bg-blue-100 dark:bg-blue-900 w-10 h-10 rounded-full flex items-center justify-center mr-3">
                <img src="/icon.png" height="60%" width="60%" alt="TimeBridge" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">TimeBridge</span>
            </button>
          </div>

          {/* Profil utilisateur au centre */}
          {isAuthenticated && (
            <Link 
              to="/profile" 
              className="flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg p-2 transition"
            >
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=3b82f6&color=fff`}
                alt={`${user?.firstName} ${user?.lastName}`}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-base font-bold text-gray-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>
            </Link>
          )}
          
          <div className="flex items-center space-x-4">
            {/* Boutons de planification - dashboard */}
            {isAuthenticated && isDashboard && (
              <>
                <button
                  onClick={onShareClick}
                  className="hidden md:flex bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition items-center text-sm"
                >
                  <ion-icon name="share-outline" className="mr-2"></ion-icon>
                  Partager
                </button>
                <button
                  onClick={onAddClick}
                  className="hidden md:flex bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition items-center text-sm"
                >
                  <ion-icon name="add" className="mr-2"></ion-icon>
                  Nouveau
                </button>
              </>
            )}

            {/* Bouton pour planning public */}
            {isPublicPlanning && onAddClick && (
              <button
                onClick={onAddClick}
                className="hidden md:flex bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition items-center text-sm"
              >
                <ion-icon name="add" className="mr-2"></ion-icon>
                Nouveau
              </button>
            )}

            <ToggleTheme />

            {!isAuthenticated && isHomepage && (
              /* Utilisateur non connecté - seulement sur la homepage et pas en format mobile */
              <>
                <button
                  onClick={handleLogin}
                  className="hidden sm:block text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition font-medium"
                >
                  Connexion
                </button>
                <button
                  onClick={handleRegister}
                  className="hidden sm:block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  S'inscrire
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar