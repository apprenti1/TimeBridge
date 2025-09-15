/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  safelist: [
    // Couleurs essentielles pour l'app
    'bg-blue-600', 'bg-blue-700', 'hover:bg-blue-700',
    'bg-gray-100', 'bg-gray-200', 'hover:bg-gray-200', 
    'bg-red-600', 'bg-red-700', 'bg-green-600',
    'bg-white', 'bg-gray-50', 'bg-green-50', 'bg-red-50',
    
    // Text colors
    'text-white', 'text-gray-900', 'text-gray-600', 'text-gray-700',
    'text-blue-600', 'text-green-800', 'text-green-700', 'text-red-800',
    
    // Borders
    'border-gray-300', 'border-gray-200', 'border-green-200', 'border-red-200',
    'border', 'border-t-transparent', 'border-4',
    
    // Focus states
    'focus:ring-2', 'focus:ring-blue-500', 'focus:border-blue-500',
    
    // Layout essentials
    'min-h-screen', 'max-w-7xl', 'max-w-md', 'mx-auto',
    'flex', 'items-center', 'justify-center', 'justify-between',
    'grid', 'grid-cols-1', 'grid-cols-2', 'gap-4', 'space-x-3', 'space-x-4', 'space-y-4',
    
    // Animations
    'animate-spin',
    
    // Padding/Margin
    'p-3', 'p-4', 'p-6', 'p-8', 
    'px-3', 'px-4', 'px-6', 'py-1', 'py-2', 'py-3', 'py-8', 'py-16',
    'mt-4', 'mt-6', 'mb-4', 'mb-6', 'mb-8',
    
    // Typography
    'text-sm', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl',
    'font-bold', 'font-medium', 'font-semibold',
    
    // Dimensions
    'w-full', 'w-8', 'w-12', 'h-8', 'h-12',
    
    // States
    'rounded', 'rounded-lg', 'shadow', 'shadow-sm',
    'transition-all', 'transition-colors', 'duration-200',
    'outline-none', 'disabled:opacity-50'
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}