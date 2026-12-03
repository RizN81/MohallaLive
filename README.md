# MohallaLive 📍📰

> **Your neighborhood, live.** Real-time, hyperlocal news, civic alerts, and community updates pinned directly to your GPS location.

MohallaLive is a location-first, hyperlocal news and civic intelligence platform built as an **Nx Monorepo** powered by **Angular** (Frontend PWA) and **NestJS** (Backend API) with **PostgreSQL + PostGIS** for high-precision spatial queries.

---

## ✨ Key Features

* **Auto-GPS Feed & Manual Pinning:** Automatically fetches localized stories via the browser's Geolocation API, with interactive map pin-dropping and locality search fallback.
* **Dynamic Radius Control:** Filter stories within `1 km` (street/society alerts), `5 km` (ward/suburb news), or `15 km` (city-wide updates).
* **Interactive Map vs. Feed Toggle:** Switch seamlessly between a chronological feed and a live vector map with category and urgency-coded markers.
* **Crowdsourced Verification:** Readers within `500m` of an active incident can verify whether it is **"Still Happening"** or **"Resolved"**.
* **Citizen Reporter Portal:** Geo-tagged story submissions with automatic EXIF metadata stripping for user privacy.
* **Admin Moderation & Geofenced Alerts:** Automated duplicate detection (`< 200m` & `< 30min`) and polygon-based web push broadcasts via Firebase Cloud Messaging (FCM).
* **Multilingual & Audio Briefs:** Built-in support for English, Hindi, and Marathi with Text-to-Speech (TTS) audio playback.

---

## 🏗️ Monorepo Architecture

This project uses **Nx** to manage the frontend, backend, and shared TypeScript libraries in a single unified workspace.

```text
mohallalive/
├── apps/
│   ├── web/                    # Angular 18+ PWA (Reader Feed, Map View & Reporter Portal)
│   ├── web-e2e/                # Playwright end-to-end tests for Angular app
│   ├── api/                    # NestJS REST API (Spatial queries, Auth, Media, Push Alerts)
│   └── api-e2e/                # API integration & spatial query tests
├── libs/
│   ├── shared/
│   │   ├── dto/                # Shared Request/Response DTOs & class-validator schemas
│   │   ├── interfaces/         # Shared TypeScript interfaces (Article, User, GeoPoint)
│   │   └── constants/          # Categories, Urgency levels, Radius presets, RBAC roles
│   └── ui/                     # Reusable Angular UI components (Map Pin, Radius Slider, News Card)
├── docker/
│   └── docker-compose.yml      # Local PostgreSQL (PostGIS) + Redis stack
├── .env.example                # Environment variable template
├── nx.json                     # Nx workspace configuration
├── package.json                # Unified dependencies and workspace scripts
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Monorepo Tooling** | Nx Workspace + TypeScript |
| **Frontend** | Angular (Standalone Components, Signals, Tailwind CSS, Angular Service Worker PWA) |
| **Backend** | NestJS (REST API, TypeORM / Prisma, Swagger/OpenAPI) |
| **Spatial Database** | PostgreSQL 16 + PostGIS (`GEOGRAPHY(Point, 4326)`, GiST Indexing) |
| **Caching & Queues** | Redis (Geohash spatial grid caching & rate limiting) |
| **Maps & Geocoding** | Mapbox GL JS / Google Maps Platform + Nominatim fallback |
| **Media & Push** | Cloudflare R2 / AWS S3 + Sharp (EXIF stripping) + Firebase Cloud Messaging (FCM) |

---

## 🚀 Getting Started

### 1. Prerequisites

Ensure you have the following installed:
* **Node.js** `>= 20.x`
* **npm** `>= 10.x` (or `pnpm`)
* **Docker & Docker Compose** (for PostgreSQL + PostGIS and Redis)

### 2. Installation

```bash
# Clone the repository
git clone [https://github.com/your-org/mohallalive.git](https://github.com/your-org/mohallalive.git)
cd mohallalive

# Install workspace dependencies
npm install
```

### 3. Environment Setup

Copy the example environment file and configure your local credentials:

```bash
cp .env.example .env
```

```env
# Database (PostgreSQL + PostGIS)
DATABASE_URL="postgresql://mohalla_user:mohalla_pass@localhost:5432/mohallalive?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT Auth
JWT_SECRET="replace-with-strong-secret"
JWT_EXPIRES_IN="7d"

# Maps & Geocoding
MAPBOX_ACCESS_TOKEN="pk.your_mapbox_token"

# Storage (S3 / Cloudflare R2)
S3_BUCKET_NAME="mohallalive-media"
S3_REGION="auto"
S3_ENDPOINT="[https://your-account.r2.cloudflarestorage.com](https://your-account.r2.cloudflarestorage.com)"
S3_ACCESS_KEY_ID="your_access_key"
S3_SECRET_ACCESS_KEY="your_secret_key"

# Firebase Cloud Messaging
FCM_PROJECT_ID="mohallalive-push"
FCM_PRIVATE_KEY="your_fcm_private_key"
FCM_CLIENT_EMAIL="firebase-adminsdk@mohallalive-push.iam.gserviceaccount.com"
```

### 4. Start Infrastructure (PostGIS & Redis)

```bash
docker compose -f docker/docker-compose.yml up -d
```

Enable the PostGIS extension and run database migrations:

```bash
npx nx run api:migration:run
```

### 5. Run the Applications

Start both the **Angular frontend** and **NestJS backend** simultaneously:

```bash
# Run both apps in parallel
npx nx run-many --target=serve --projects=web,api --parallel=2
```

Or run them individually:

```bash
# Start NestJS API (http://localhost:3000/api/v1)
npx nx serve api

# Start Angular Web App (http://localhost:4200)
npx nx serve web
```

* **Frontend URL:** `http://localhost:4200`
* **Backend API Base:** `http://localhost:3000/api/v1`
* **Swagger API Docs:** `http://localhost:3000/api/docs`

---

## 📡 Core API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/feed` | Public | Fetch localized news (`?lat=&lng=&radius_km=&category=&page=`) |
| `POST` | `/api/v1/articles` | Citizen / Reporter | Submit a geo-tagged news report or tip |
| `POST` | `/api/v1/articles/:id/verify` | Citizen | Vote `"still_active"` or `"resolved"` (requires proximity `< 500m`) |
| `GET` | `/api/v1/moderation/queue` | Moderator / Admin | List pending articles & flagged duplicates (`< 200m`, `< 30m`) |
| `PATCH` | `/api/v1/moderation/:id` | Moderator / Admin | Approve, reject, or merge duplicate reports |
| `POST` | `/api/v1/alerts/broadcast` | Admin | Send geofenced FCM push notification to a drawn map polygon |

---

## 🧪 Testing & Linting

```bash
# Run unit tests across all apps and shared libs
npx nx run-many --target=test --all

# Run only tests affected by your recent git changes
npx nx affected --target=test

# Lint the entire monorepo
npx nx run-many --target=lint --all

# Build production bundles
npx nx run-many --target=build --projects=web,api --configuration=production
```

---

## 🔒 Privacy & Security Standards

* **Coordinate Grid Snapping:** Reader GPS coordinates passed to `/api/v