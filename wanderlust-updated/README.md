# 🌍 Wanderlust

Wanderlust is a travel exploration web app that helps users discover destinations, plan trips, and share experiences. A full-stack travel listing app — React (Vite) frontend + Express/MongoDB backend.

## Features

- Browse travel destinations
- Interactive maps
- User reviews and ratings
- Authentication (login/signup)
- Save favorite places

## Tech Stack

- Frontend: HTML, CSS, JavaScript, React
- Backend: Node.js, Express
- Database: MongoDB
- APIs: Mapbox / Google Maps

```
wanderlust-v2/
├── frontend/   ← React + Vite
└── backend/    ← Express + Mongoose
```

---



### 1. Start the Backend

```terminal
cd wanderlust-updated
cd backend     
npm install
npm run dev                # runs on http://localhost:8080
```

**Requirements:**
- Node.js 18+
- MongoDB running locally (`mongod`)
- MongoDB Compass 

### 2. Start the Frontend

```bash
cd wanderlust-updated
cd frontend
npm install
npm run dev                # runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---


## 📡 API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/me` | — | Get current user |
| `POST` | `/signup` | — | Register a new user |
| `POST` | `/login` | — | Login |
| `GET` | `/logout` | — | Logout |
| `GET` | `/listings` | — | All listings |
| `POST` | `/listings` | ✅ | Create listing |
| `GET` | `/listings/:id` | — | Single listing |
| `PUT` | `/listings/:id` | ✅ owner | Update listing |
| `DELETE` | `/listings/:id` | ✅ owner | Delete listing |

---

