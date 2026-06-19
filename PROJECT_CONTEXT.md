# Sawari: Project Context & Manifesto

## 1. Core Identity & Constraints
* **Project Name:** Sawari — Rickshaw Ride-Hailing App
* **Context:** Final Year Project (FYP) for Computer Science/Software Engineering
* **Goal:** Working prototype for defense and external examiner demo
* **Budget:** 0 PKR (Strictly no paid services, no credit cards, no Play Store fees)
* **Location:** Lahore, Pakistan (Targeting 5–10 major zones for demo)

## 2. Tech Stack (The "Local-First" Architecture)
* **Mobile:** React Native (Passenger + Driver apps in one codebase or separate)
* **Backend:** Node.js + Express.js
* **Database:** PostgreSQL with **Prisma ORM**
* **Networking:** LocalTunnel (for persistent-ish public URLs) or Local IP (Wi-Fi)
* **Real-time:** Socket.io (Push Model) for live location and ride coordination
* **Authentication:** Manual JWT (JSON Web Tokens) with `bcrypt` hashing
* **Maps:** OpenStreetMap (OSM) via `react-native-maps`
* **Routing:** OSRM (Open Source Routing Machine) public API
* **Admin Panel:** Next.js (Web-based dashboard)

## 3. Business Logic & Product Rules
* **Currency:** All monetary values in PKR, stored as **Integer Paisa** (1 PKR = 100 paisa)
* **Pricing:** Fixed fares based on Admin-defined zone-to-zone matrices (No dynamic pricing)
* **Driver Approval:** Manual approval via Admin panel before a driver can go online
* **Live Location:** Driver emits location via WebSockets; server updates a `live_location` column in the `Drivers` table (no heavy history logs)
* **Concurrency:** One active ride per driver; one active request per passenger
* **Storage:** Images selected from pre-defined signs/icons (no user uploads to save bandwidth/storage)

## 4. Backend Development Roadmap (Vertical Slices)

### Slice 1: Authentication Foundation
* **Database:** Define `User` and `Driver` models (id, phone, password, role)
* **Logic:** Implement registration, login, and JWT middleware
* **Goal:** Protect routes and identify users

### Slice 2: Geography & Fare Setup
* **Database:** Create `Zone` (name, coordinates) and `Fare` (source, destination, price_paisa)
* **Logic:** CRUD for zones and price matrix
* **Goal:** Provide the "map" and "pricing" for the app

### Slice 3: Ride Request & Dispatch (WebSockets)
* **Logic:** Handle `ride_request` socket event. Calculate fare from DB. Broadcast to nearby online drivers.
* **Goal:** Establish communication between passenger and driver

### Slice 4: The Live Ride
* **Logic:** Handle real-time location updates from driver. Push updates to the passenger room via Socket.io.
* **Goal:** Real-time movement on the map

### Slice 5: Completion & Billing
* **Logic:** Ride status transitions (PENDING -> ACCEPTED -> PICKED_UP -> COMPLETED). Finalize ledger entries.
* **Goal:** Close the loop on a successful transaction

## 5. Project Initialization (v0.1.0)

### Directory Structure
```
sawari_v_1.0.0/
├── contracts/              ← Shared source of truth
│   ├── apiEndpoints.js
│   ├── responseFormat.js
│   ├── rideStates.js
│   ├── socketEvents.js
│   ├── validation.js
│   ├── roles.js
│   └── pricing.js
├── backend/                ← Node.js + Express API
│   ├── src/
│   │   ├── index.js
│   │   ├── prismaClient.js
│   │   └── routes/auth.js
│   ├── prisma/schema.prisma
│   ├── package.json
│   └── README.md
├── admin/                  ← React + Vite dashboard
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── README.md
├── mobile/                 ← React Native (Expo)
│   ├── App.js
│   ├── app.json
│   ├── package.json
│   └── README.md
├── .gitignore
├── .env.example
├── README.md
└── PROJECT_CONTEXT.md
```

### Configured Services

**Backend (Slice 1: Auth Foundation)**
- User & Driver models with phone/password auth
- JWT token generation (12h expiry)
- Registration & Login endpoints at `/api/auth`
- Prisma schema prepared for Slices 2–5 (Zone, Fare, Ride, LiveLocation, Ledger)

**Admin Dashboard (Placeholder)**
- React + Vite scaffold with tabbed UI shell
- Ready for Zone, Fare, Driver, and Ride management features

**Mobile App (Placeholder)**
- React Native + Expo scaffold
- Role selector (PASSENGER / DRIVER) on startup
- Responsive UI shell for role-based navigation

### Database Setup

1. Create PostgreSQL database:
   ```bash
   createdb sawari_db
   ```

2. Backend setup:
   ```bash
   cd backend
   npm install
   cp ../.env.example .env
   npm run generate
   npm run migrate dev
   npm run dev
   ```

### Environment Variables

File: `.env`
```
DATABASE_URL=postgresql://postgres:0506878238@127.0.0.1:5432/sawari_db
PORT=4000
JWT_SECRET=sawari_dev_secret
NODE_ENV=development
OSRM_API_URL=https://routing.openstreetmap.de/routed-bike
API_BASE_URL=http://127.0.0.1:4000/api
```

### Git Configuration

- Repository initialized with `git init` in `/sawari_v_1.0.0`
- User configured: `dev@sawari.local`
- Ready for first commit: `git add . && git commit -m "v0.1.0: Initial project scaffold"`
