# 🗓️ TimeBridge - Application de Planning Collaboratif

Une application moderne de planning collaboratif permettant de créer, partager et gérer des créneaux horaires avec des demandes anonymes en temps réel.

## 🚀 Fonctionnalités

- ✅ **Authentification JWT complète** (inscription, connexion, profil)
- ✅ **Gestion des créneaux** (CRUD avec emojis et couleurs)
- ✅ **Demandes anonymes** (sans inscription requise)
- ✅ **Temps réel** (WebSocket avec synchronisation instantanée)
- ✅ **Interface responsive** (Mobile-first avec Ion Icons)
- ✅ **Partage public** (liens uniques pour plannings)
- ✅ **Validation des demandes** (approbation/rejet en temps réel)

## 🏗️ Architecture

### Backend (NestJS)
- **Framework**: NestJS + TypeScript
- **Base de données**: PostgreSQL + Prisma ORM
- **Authentification**: JWT + Passport
- **Temps réel**: WebSocket Gateway
- **Validation**: class-validator + class-transformer

### Frontend (React + Vite)
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Ion Icons (obligatoire selon les specs)
- **Routing**: React Router
- **État**: Hooks personnalisés
- **WebSocket**: Natif (pas Socket.io)

### Infrastructure
- **Conteneurisation**: Docker + Docker Compose
- **Réseau**: Bridge isolé `timebridge-network`
- **Volumes**: Persistance PostgreSQL
- **Proxy**: Nginx pour le frontend

## 📦 Structure du Projet

```
timebridge/
├── docker-compose.yaml           # Configuration Docker complète
├── .env.example                  # Variables d'environnement
├── backend/                      # API NestJS
│   ├── Dockerfile
│   ├── src/
│   │   ├── auth/                # Module authentification
│   │   ├── planning/            # Module planning + WebSocket
│   │   ├── requests/            # Module demandes anonymes
│   │   ├── prisma/              # Service Prisma
│   │   └── common/              # Guards, décorateurs
│   └── prisma/                  # Schema et migrations
├── frontend/                    # Application React
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── components/          # Composants réutilisables
│       ├── pages/               # Pages de l'application
│       ├── services/            # API calls et WebSocket
│       ├── hooks/               # Hooks personnalisés
│       └── types/               # Types TypeScript
└── icons/                       # Icons fournis (favicon, etc.)
```

## 🐳 Démarrage rapide avec Docker

### 1. Cloner et configurer
```bash
git clone <repository>
cd timebridge
cp .env.example .env
```

### 2. Configurer les ports (optionnel)
```bash
# Copier et personnaliser la configuration
cp .env.example .env

# Modifier les ports selon vos besoins
nano .env
```

### 3. Lancer l'environnement complet
```bash
docker compose up -d
```

### 4. Accéder aux services
- **Frontend**: http://localhost:3000 (configurable via `FRONTEND_PORT`)
- **Backend API**: http://localhost:3001 (configurable via `BACKEND_PORT`)
- **Base de données**: PostgreSQL sur le port 5433 (configurable via `POSTGRES_PORT`)

## 🔧 Développement

### Backend (NestJS)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

### Base de données
```bash
# Migrations Prisma
npx prisma migrate dev

# Interface Prisma Studio
npx prisma studio

# Reset de la base
npx prisma migrate reset
```

## 📡 API Endpoints

### Authentification
```
POST   /auth/register           # Inscription
POST   /auth/login             # Connexion
GET    /auth/profile           # Profil utilisateur (JWT requis)
```

### Planning
```
GET    /planning               # Planning utilisateur (JWT requis)
POST   /planning/slots         # Créer créneau (JWT requis)
PUT    /planning/slots/:id     # Modifier créneau (JWT requis)
DELETE /planning/slots/:id     # Supprimer créneau (JWT requis)
GET    /planning/share/:userId # Planning public (pas de JWT)
```

### Demandes Anonymes
```
POST   /requests               # Créer demande (PAS DE JWT)
GET    /requests               # Demandes reçues (JWT requis)
PUT    /requests/:id/approve   # Approuver (JWT requis)
PUT    /requests/:id/reject    # Rejeter (JWT requis)
PUT    /requests/:id           # Modifier (JWT requis)
```

## ⚡ WebSocket Events

### Client → Server
```typescript
'joinPlanning'    // Rejoindre planning (avec userId)
'leavePlanning'   // Quitter planning
```

### Server → Client
```typescript
'newRequest'      // Nouvelle demande reçue
'requestUpdated'  // Demande validée/refusée
'slotCreated'     // Nouveau créneau ajouté
'slotUpdated'     // Créneau modifié
'slotDeleted'     // Créneau supprimé
```

## 🎨 Design System

### Couleurs (Tailwind)
- **Primary**: blue-600 (TimeBridge)
- **Success**: green-600 (Approuvé)
- **Warning**: yellow-500 (En attente)
- **Danger**: red-600 (Refusé)

### Icons (Ion Icons - OBLIGATOIRE)
```tsx
<ion-icon name="calendar-outline"></ion-icon>
<ion-icon name="person-outline"></ion-icon>
<ion-icon name="add"></ion-icon>
<ion-icon name="share-outline"></ion-icon>
```

### Composants
- **Switches modernes** (remplace les checkboxes)
- **Emojis** dans tous les créneaux (maxlength="2")
- **Responsive mobile-first**

## 🚀 Production

### Build et déploiement
```bash
# Build des images
docker-compose build

# Lancement en production
docker-compose up -d

# Logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Variables d'environnement
```env
# 🐳 PORTS - Configurables selon vos besoins
FRONTEND_PORT=3000
BACKEND_PORT=3001  
POSTGRES_PORT=5433

# 🔒 SÉCURITÉ
JWT_SECRET="your-super-secret-jwt-key-256-bits-CHANGE-IN-PRODUCTION"
JWT_EXPIRES_IN="7d"

# 🗄️ BASE DE DONNÉES
POSTGRES_DB="timebridge"
POSTGRES_USER="timebridge_user"
POSTGRES_PASSWORD="timebridge_secure_password"

# 🌍 ENVIRONNEMENT
NODE_ENV="development"

# 🎯 FRONTEND (injectées automatiquement)
VITE_API_URL="http://localhost:${BACKEND_PORT}"
VITE_WS_URL="ws://localhost:${BACKEND_PORT}"
```

### Exemples de configuration
```bash
# Développement avec ports personnalisés
FRONTEND_PORT=4000
BACKEND_PORT=4001
POSTGRES_PORT=5434

# Production
NODE_ENV=production
JWT_SECRET="ultra-secure-256-bits-production-key"
FRONTEND_URL="https://monapp.com"
VITE_API_URL="https://api.monapp.com"
VITE_WS_URL="wss://api.monapp.com"
```

## 🧪 Tests

```bash
# Tests backend
npm run test
npm run test:e2e
npm run test:cov

# Tests frontend
npm run test
```

## 📚 Documentation

- **NestJS**: https://docs.nestjs.com
- **Prisma**: https://www.prisma.io/docs
- **React**: https://react.dev
- **Tailwind**: https://tailwindcss.com/docs
- **Ion Icons**: https://ionic.io/ionicons

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push sur la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

**🎯 TimeBridge** - Planning collaboratif moderne avec demandes anonymes temps réel