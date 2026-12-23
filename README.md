<div align="center">

<img src="docs/banner.svg" alt="Smart Convoyeurs" width="100%">

![React](https://img.shields.io/badge/React_19-20232A?logo=react)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?logo=postgresql&logoColor=white)

</div>

Application de suivi des arrêts de convoyeurs : tableau de bord, historique, maintenance, météo et estimation du risque de panne.

> **Données fictives** : toutes les données de ce dépôt sont générées aléatoirement pour la démonstration.

## Points forts

- 📊 **Tableau de bord** : indicateurs, évolution mensuelle et causes principales d’arrêt.
- 🧠 **Maintenance prédictive** : score à base de règles et régression logistique.
- 🤖 **Assistant IA** : interroge l’API à l’aide d’outils (function calling).
- 🌦️ **Météo** prise en compte dans l’analyse du risque.
- 🔐 **API sécurisée** : JWT avec jeton de rafraîchissement et rôles.
- 📘 **Documentation Swagger** et base PostgreSQL gérée avec Prisma.

## Démo animée

<div align="center">

<img src="docs/screenshots/demo.gif" alt="Parcours de l’application" width="100%">

</div>

## Captures d’écran

| Dashboard | Convoyeurs |
|:---:|:---:|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Convoyeurs](docs/screenshots/convoyeurs.png) |
| **Fiche convoyeur** | **Arrêts et incidents** |
| ![Détail](docs/screenshots/details.png) | ![Arrêts](docs/screenshots/arrets.png) |
| **Maintenance** | **Prédiction** |
| ![Maintenance](docs/screenshots/maintenance.png) | ![Prédiction](docs/screenshots/prediction.png) |

## Parcours d’un arrêt

```mermaid
sequenceDiagram
  participant D as Données
  participant A as Application
  participant M as Météo
  participant U as Responsable
  D->>A: Historique des arrêts
  M->>A: Conditions en direct
  A->>A: Score de risque par convoyeur
  A->>U: Priorités de maintenance
```

## Niveaux de risque

| Score | Niveau | Action |
|---|---|---|
| 70 et plus | 🔴 Critique | Intervention immédiate |
| 45 à 69 | 🟠 Élevé | Maintenance sous 7 jours |

## Fonctionnalités

| Page | Contenu |
|---|---|
| Dashboard | KPIs, évolution mensuelle, top causes, types d’arrêts |
| Convoyeurs | Liste, taux correctif et fiche détaillée |
| Arrêts | Historique avec filtres |
| Maintenance | Corrective, préventive et recommandations |
| Météo | Conditions en direct via Open-Meteo |
| Prédiction | Score à base de règles et régression logistique |

## Architecture

```mermaid
flowchart LR
  U([Utilisateur]) --> F[Frontend React + Vite]
  F --> J[(JSON de démonstration)]
  F --> W[API Open-Meteo]
  F -. assistant IA .-> B[API NestJS :3000]
  B --> P[Prisma] --> D[(PostgreSQL)]
```

> Le frontend affiche des données de démonstration ; l’assistant IA s’appuie sur l’API.

## Calcul du score de risque

```mermaid
pie showData
  title Poids des facteurs
  "Tendance sur 30 jours" : 35
  "Taux correctif" : 30
  "Météo" : 20
  "Durée moyenne des arrêts" : 15
```

```mermaid
flowchart TD
  H[Historique des arrêts] --> R[Score par règles]
  W[Météo en direct] --> R
  H --> M[Régression logistique]
  R --> N{Niveau de risque}
  N --> A[Action recommandée]
  M --> A
```

## Lancer le frontend

```bash
cd frontend
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

## Structure

```
├── src/        API NestJS (auth, arrêts, convoyeurs, maintenance, météo, prédiction, IA)
├── frontend/   React, pages, services et données de démonstration
├── prisma/     schéma, migrations et seed
└── docs/       bannière
```

## Lancer le backend

Prérequis : Node.js 20+ et PostgreSQL 16.

```bash
npm install
cp .env.example .env   # puis compléter les valeurs
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

Documentation Swagger : http://localhost:3000/api/docs

## Modules de l’API

| Module | Routes |
|---|---|
| `ai` | 1 |
| `arrets` | 5 |
| `auth` | 5 |
| `convoyeurs` | 5 |
| `dashboard` | 7 |
| `health` | 1 |
| `maintenances` | 5 |
| `meteo` | 2 |
| `prediction` | 3 |
