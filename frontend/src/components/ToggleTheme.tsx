import { useDarkMode } from '../hooks/useDarkMode'

const ToggleTheme = () => {
  const { darkMode, toggleDarkMode } = useDarkMode()

  return (
    <button
      onClick={toggleDarkMode}
      className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
      aria-label={darkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
    >
      {darkMode ? (
        <ion-icon name="sunny-outline" className="text-xl"></ion-icon>
      ) : (
        <ion-icon name="moon-outline" className="text-xl"></ion-icon>
      )}
    </button>
  )
}

export default ToggleTheme