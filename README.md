# Virtual Lab Platform — Anna University

A production-ready virtual lab system for engineering students built with React, Node.js, Express, and MongoDB.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 19 + Vite + Tailwind CSS v4       |
| Backend   | Node.js + Express.js                    |
| Database  | MongoDB + Mongoose                      |
| Auth      | JWT (JSON Web Tokens)                   |
| Charts    | Chart.js + react-chartjs-2              |
| Icons     | Lucide React                            |

---

## Project Structure

```
virtual lab/
├── backend/
│   ├── controllers/       # authController, labController, dashboardController
│   ├── middleware/        # JWT auth middleware
│   ├── models/            # User, Lab, Progress schemas
│   ├── routes/            # /api/auth, /api/labs, /api/dashboard
│   ├── .env
│   └── server.js
└── frontend/
    └── src/
        ├── components/    # Navbar, AuthModal, LabCard, StatCard, LoadingSkeleton
        ├── context/       # AuthContext, ThemeContext
        ├── hooks/
        ├── layouts/       # ProtectedRoute
        ├── pages/         # HomePage, LabsPage, WorkspacePage, DashboardPage
        └── services/      # api.js (axios)
```

---

## Prerequisites

- Node.js >= 18
- MongoDB running locally on port 27017 (or update MONGO_URI in .env)

---

## Setup & Run

### 1. Start MongoDB
Make sure MongoDB is running locally:
```bash
mongod
```

### 2. Start Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs on: http://localhost:5000

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

---

## API Endpoints

### Auth
| Method | Endpoint            | Description        | Auth |
|--------|---------------------|--------------------|------|
| POST   | /api/auth/register  | Register new user  | No   |
| POST   | /api/auth/login     | Login user         | No   |
| GET    | /api/auth/me        | Get current user   | Yes  |

### Labs
| Method | Endpoint            | Description              | Auth |
|--------|---------------------|--------------------------|------|
| GET    | /api/labs           | Get all labs (filterable)| Yes  |
| GET    | /api/labs/:id       | Get lab by ID            | Yes  |
| POST   | /api/labs/run       | Execute code (mock)      | Yes  |

### Dashboard
| Method | Endpoint                 | Description           | Auth |
|--------|--------------------------|-----------------------|------|
| GET    | /api/dashboard           | Get user dashboard    | Yes  |
| POST   | /api/dashboard/progress  | Update experiment progress | Yes |

---

## Features

- **Authentication** — JWT login/register with role-based access (student/admin)
- **Dark/Light Mode** — Persistent theme toggle
- **Lab Browser** — Filter by department (CSE, ECE, AI & DS) and difficulty
- **Code Workspace** — Split-screen editor with output panel and AI assistant
- **AI Assistant** — Simulated chat assistant with contextual hints
- **Dashboard** — Bar, Line, and Doughnut charts with weekly activity tracking
- **Responsive** — Mobile-first design, works on all screen sizes
- **Lazy Loading** — Code-split pages for fast initial load

---

## Environment Variables (backend/.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/virtuallab
JWT_SECRET=virtuallab_secret_key_2024
NODE_ENV=development
```

---

## Production Build

```bash
cd frontend
npm run build
# Outputs to frontend/dist/
```

Serve the dist folder with any static host (Vercel, Netlify, S3) and deploy the backend to Railway, Render, or EC2.
