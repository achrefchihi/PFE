# Backend Serveur de Sondages

Ce dossier contient le serveur backend Node.js/Express avec PostgreSQL pour l'application de sondages en réseau local.

## Prérequis

- **Node.js** (version 16 ou supérieure) - [Télécharger](https://nodejs.org/)
- **PostgreSQL** (version 12 ou supérieure) - [Télécharger](https://www.postgresql.org/download/)

## Installation

### 1. Installer PostgreSQL

1. Téléchargez et installez PostgreSQL depuis le site officiel
2. Pendant l'installation, notez le mot de passe du superutilisateur `postgres`
3. Assurez-vous que le port 5432 est utilisé (par défaut)

### 2. Créer la base de données

Ouvrez **pgAdmin** ou utilisez la ligne de commande :

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE survey_db;

# Quitter
\q
```

### 3. Initialiser les tables

```bash
# Exécuter le script d'initialisation
psql -U postgres -d survey_db -f init-database.sql
```

Ou copiez-collez le contenu de `init-database.sql` dans pgAdmin.

### 4. Configurer le serveur

Modifiez les variables dans `server.js` ou créez un fichier `.env` :

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=survey_db
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
ADMIN_USER=admin
ADMIN_PASS=votre_mot_de_passe_admin
PORT=3001
```

### 5. Installer les dépendances et démarrer

```bash
# Dans le dossier backend-server
npm install

# Démarrer le serveur
npm start
```

## Accès depuis les tablettes

1. Trouvez l'adresse IP du PC admin :
   - Windows : `ipconfig` dans le terminal
   - macOS/Linux : `ifconfig` ou `ip addr`

2. Notez l'adresse IPv4 (ex: `192.168.1.100`)

3. Les tablettes accéderont à : `http://192.168.1.100:3001`

## Configuration du Frontend

Dans l'application React, modifiez l'URL de l'API pour pointer vers le PC admin :

```typescript
// src/lib/api.ts
const API_URL = 'http://192.168.1.100:3001'; // Remplacez par l'IP du PC admin
```

## Endpoints API

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/health` | Vérifier que le serveur fonctionne |
| GET | `/api/surveys` | Liste tous les sondages |
| GET | `/api/surveys/active` | Liste les sondages actifs |
| GET | `/api/surveys/:id` | Récupère un sondage |
| POST | `/api/surveys` | Crée/met à jour un sondage |
| DELETE | `/api/surveys/:id` | Supprime un sondage |
| GET | `/api/responses` | Liste toutes les réponses |
| GET | `/api/responses/survey/:id` | Réponses d'un sondage |
| POST | `/api/responses` | Enregistre une réponse |
| POST | `/api/admin/login` | Connexion admin |

## Dépannage

### Le serveur ne démarre pas
- Vérifiez que PostgreSQL est en cours d'exécution
- Vérifiez les informations de connexion dans `server.js`

### Les tablettes ne peuvent pas se connecter
- Vérifiez que tous les appareils sont sur le même réseau WiFi
- Vérifiez que le pare-feu Windows autorise le port 3001
- Testez avec `http://IP_DU_PC:3001/api/health` dans un navigateur

### Erreur de base de données
- Vérifiez que la base `survey_db` existe
- Vérifiez que les tables ont été créées avec `init-database.sql`
