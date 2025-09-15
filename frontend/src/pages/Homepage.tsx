import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const Homepage = () => {
  const navigate = useNavigate()

  const handleLogin = () => {
    navigate('/login')
  }

  const handleRegister = () => {
    navigate('/register')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <div className="bg-blue-100 dark:bg-blue-900 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
            <img src="/icon.png" height="60%" width="60%" alt="TimeBridge" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Connectez vos <span className="text-blue-600">plannings</span>
          </h1>
          
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            TimeBridge révolutionne la planification collaborative. Partagez votre planning, recevez des demandes anonymes de créneaux, et gérez tout en temps réel.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
            <button
              onClick={handleRegister}
              className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition font-medium text-lg"
            >
              Commencer gratuitement
            </button>
            <button
              onClick={handleLogin}
              className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-8 py-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition font-medium text-lg"
            >
              Se connecter
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white dark:bg-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Fonctionnalités principales
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Tout ce dont vous avez besoin pour une planification efficace
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center p-6">
              <div className="bg-blue-100 dark:bg-blue-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ion-icon name="calendar-outline" className="text-3xl text-blue-600 dark:text-blue-400"></ion-icon>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Planning Partagé</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Créez et partagez vos plannings avec un simple lien. Vos créneaux sont organisés par couleurs et emojis.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center p-6">
              <div className="bg-green-100 dark:bg-green-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ion-icon name="people-outline" className="text-3xl text-green-600 dark:text-green-400"></ion-icon>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Demandes Anonymes</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Les visiteurs peuvent demander des créneaux anonymement, sans inscription. Vous validez ou refusez en un clic.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center p-6">
              <div className="bg-purple-100 dark:bg-purple-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ion-icon name="flash-outline" className="text-3xl text-purple-600 dark:text-purple-400"></ion-icon>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Temps Réel</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Toutes les modifications se synchronisent instantanément. Notifications en direct pour les nouvelles demandes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Comment ça marche ?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Créez votre planning</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Ajoutez vos créneaux avec emojis et couleurs
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Partagez le lien</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Un lien unique pour partager votre planning
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="bg-purple-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Recevez des demandes</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Les visiteurs demandent des créneaux anonymement
              </p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="bg-orange-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Validez en temps réel</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Acceptez ou modifiez les demandes instantanément
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Prêt à révolutionner votre planning ?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Rejoignez TimeBridge dès aujourd'hui et découvrez la planification collaborative.
          </p>
          <button
            onClick={handleRegister}
            className="bg-white text-blue-600 px-8 py-4 rounded-lg hover:bg-blue-50 transition font-medium text-lg"
          >
            Commencer maintenant
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                <img src="/icon.png" height="60%" width="60%" alt="TimeBridge" />
              </div>
              <span className="text-lg font-semibold">TimeBridge</span>
            </div>
            <div className="text-gray-400 text-sm">
              © 2025 TimeBridge. Planification collaborative simplifiée.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Homepage