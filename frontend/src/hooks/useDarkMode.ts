import { useState, useEffect } from 'react'

export const useDarkMode = () => {
  const [darkMode, setDarkMode] = useState(() => {
    // Initialiser directement depuis localStorage
    return localStorage.getItem('darkMode') === 'true'
  })

  useEffect(() => {
    // Appliquer l'état initial au DOM
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const toggleDarkMode = () => {
    console.log('Toggle dark mode clicked, current state:', darkMode)
    
    // Basculer l'état
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    
    // Appliquer au DOM
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    
    // Sauvegarder
    localStorage.setItem('darkMode', newDarkMode.toString())
    
    console.log('New dark mode state:', newDarkMode)
  }

  return { darkMode, toggleDarkMode }
}