# Netflix Clone (Full-Stack)

A full-stack Netflix Clone web application built with **Node.js + Express** backend and **React.js + Tailwind CSS** frontend.

---

## 🍿 Features

- **Netflix-Authentic UI**:
  - Dark cinematic theme with signature Netflix Red (`#E50914`).
  - Hero Billboard Banner with high-resolution artwork, auto-gradient blend, sound toggle, play & more info triggers.
  - Horizontal scrolling category rows (Trending Now, Netflix Originals, Top Rated, Action & Thrillers, Sci-Fi & Cyberpunk, Dramas) with smooth left/right controls.
  - Card hover effect: dynamic scaling, quick play, watchlist toggle, like button, and details trigger.
- **Interactive Fullscreen Video Player**:
  - HTML5 video playback with streaming video sources.
  - Custom Netflix player controls: Play/Pause, 10s Rewind, 10s Fast-Forward, Duration Scrubber, Volume slider, Playback speed selector (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x), and Fullscreen mode.
  - Keyboard shortcuts (`Space` to toggle play, `Left/Right` to skip 10s, `M` to mute, `F` for fullscreen, `Esc` to exit).
- **Detailed Movie & Series Modal**:
  - Backdrop preview, match score, maturity rating, duration, 4K Ultra HD & Dolby Atmos badges.
  - Full synopsis, cast list, genres, and mood tags.
  - "More Like This" recommendations grid.
- **Live Search**:
  - Real-time debounced search by movie title, actor, genre, and tags.
- **Authentication & User Management**:
  - JWT-based authentication with bcrypt password hashing.
  - **1-Click Guest Demo**: Instantly test without typing credentials.
  - Sign in / Sign up modal with input validation.
- **Watchlist ("My List")**:
  - Add or remove movies with persistent sync to the backend API.
  - Dedicated "My List" view.
- **Multi-Profile Switcher ("Who's watching?")**:
  - Switch between profiles (e.g. User 1, Kids, Gamer).
  - Add new profiles with kid-safe designation.

---

## 🚀 Getting Started

### 1. Start Both Backend & Frontend Together
From the root directory:
```bash
npm run dev
```

### Or Start Independently:

#### **Backend (Node.js & Express - Port 5000)**
```bash
cd backend
npm start
```

#### **Frontend (React & Vite - Port 5173)**
```bash
cd frontend
npm run dev
```

Then open your browser at **`http://localhost:5173`**.

---

## 🔑 Demo Account
- **Quick Demo Button**: Click **"Sign In"** -> **"Quick 1-Click Guest Demo"**
- **Or Manual Login**:
  - **Email**: `demo@netflix.com`
  - **Password**: `netflix123`

---

## 📡 API Endpoints (Backend)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/movies/feed` | All grouped categories for homepage rows |
| `GET` | `/api/movies/featured` | Top premier title for Hero Billboard |
| `GET` | `/api/movies/search?q=:query` | Live search by keyword |
| `GET` | `/api/movies/:id` | Full movie details with recommendations |
| `POST` | `/api/auth/login` | Login user |
| `POST` | `/api/auth/register` | Register new account |
| `GET` | `/api/auth/me` | Fetch authenticated user data |
| `GET` | `/api/user/watchlist` | Get items in watchlist |
| `POST` | `/api/user/watchlist` | Add item to watchlist |
| `DELETE` | `/api/user/watchlist/:id` | Remove item from watchlist |
| `POST` | `/api/user/switch-profile` | Switch active profile |
| `POST` | `/api/user/add-profile` | Add new profile |
