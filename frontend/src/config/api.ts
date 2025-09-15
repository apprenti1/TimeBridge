// Détecter l'URL de base de l'API
const getApiBaseUrl = (): string => {
  // Si on a une variable d'environnement, l'utiliser (priorité absolue)
  if (import.meta.env.VITE_API_URL) {
    console.log('📝 Utilisation de VITE_API_URL:', import.meta.env.VITE_API_URL);
    return import.meta.env.VITE_API_URL;
  }
  
  // Sinon, détecter automatiquement l'IP locale
  const hostname = window.location.hostname;
  
  // Si c'est un tunnel ngrok, utiliser l'URL backend ngrok
  if (hostname.includes('.ngrok-free.app') || hostname.includes('.ngrok.io')) {
    console.log('🌐 Accès via ngrok détecté, utilisation du backend ngrok');
    return 'https://ff03741df803.ngrok-free.app';
  }
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    console.log('🏠 Accès en localhost, utilisation de l\'API locale');
    // Vérifier d'abord si on peut utiliser l'API ngrok même depuis localhost
    return 'https://ff03741df803.ngrok-free.app';
  }
  
  // Si on accède via une IP locale, utiliser cette IP pour l'API
  console.log('📡 Accès via IP locale, utilisation de l\'API sur la même IP');
  return `http://${hostname}:3001`;
};

// TEMPORAIRE : URL en dur pour résoudre le problème
export const API_BASE_URL = 'https://ff03741df803.ngrok-free.app';

// Helper pour créer des headers avec ngrok bypass
export const createApiHeaders = (additionalHeaders: Record<string, string> = {}) => {
  return {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
    ...additionalHeaders
  };
};

// Alert pour être sûr que le nouveau code se charge
alert('🔥 NOUVEAU CODE CHARGÉ + NGROK FIX ! API_BASE_URL = ' + 'https://ff03741df803.ngrok-free.app');

// Debug temporaire pour diagnostiquer le problème
console.log('🔧 Configuration API Debug:');
console.log('  - Window hostname:', typeof window !== 'undefined' ? window.location.hostname : 'Server-side');
console.log('  - VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('  - API_BASE_URL final:', API_BASE_URL);

