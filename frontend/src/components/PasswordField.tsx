import { useState } from 'react'

interface PasswordFieldProps {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  required?: boolean
  className?: string
  focusRingColor?: string
}

const PasswordField = ({ 
  label, 
  name, 
  value, 
  onChange, 
  placeholder = "••••••••",
  required = false,
  className = "",
  focusRingColor = "focus:ring-blue-500"
}: PasswordFieldProps) => {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={`w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg ${focusRingColor} focus:border-transparent outline-none transition bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition"
        >
          <ion-icon name={showPassword ? "eye-off-outline" : "eye-outline"}></ion-icon>
        </button>
      </div>
    </div>
  )
}

export default PasswordField