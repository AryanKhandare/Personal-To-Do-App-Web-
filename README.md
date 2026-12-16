# TaskFlow — Personal To-Do App (GetFly Technologies)

A full-stack personal task management web application built with **React.js**, **Node.js**, **Express.js**, and **MongoDB**. Designed with a clean, responsive SaaS interface and strict backend-enforced multi-user data isolation so each user's tasks remain private to their account.

---

## Key Features

- **Multi-User Authentication**: Account registration, login, logout (with server-side token revocation), and persistent authenticated sessions using JWT and `bcryptjs`.
- **Complete Task Management**: Create, view, edit, delete (with confirmation dialog), mark completed, and reopen personal tasks.
- **Rich Task Details**: Title, description, priority level (`low`, `medium`, `high`), due date and time, and automatic status classification.
- **Dynamic Task Overview Dashboard**: Live statistics calculated from the authenticated user's tasks in MongoDB:
  - **Pending**: Open tasks not yet completed.
  - **Completed**: Finished tasks (excluded from Overdue and Upcoming counts).
  - **Overdue**: Open tasks whose due date and time have passed.
  - **Upcoming**: Open tasks with a future due date and time.
- **Search, Filter & Sort**: Real-time search across task titles and descriptions, status filtering (`All`, `Pending`, `Upcoming`, `Overdue`, `Completed`), priority filtering, and sorting by due date, priority, or creation time.
- **Profile & Security Management**: View account details, update name and email, and securely change account password after verifying the current password.
- **Responsive Design**: Adaptive sidebar navigation on desktop, slide-over navigation drawer on mobile, and touch-friendly task cards and modals across desktop, tablet, and mobile viewports.

---

## Technology Stack

### Frontend
- **React.js 18** (with Vite)
- **React Router DOM v6** for protected and public routing
- **Modern CSS** (custom design tokens, responsive grid/flex layouts, loading skeletons, toast notifications)
- **Lucide React** for consistent iconography
- **Axios** with request/response interceptors for authenticated API communication

### Backend
- **Node.js** & **Express.js** (modular REST API architecture)
- **MongoDB** & **Mongoose** for schema modeling, validation, and indexing
- **JSON Web Tokens (`jsonwebtoken`)** for stateless authentication + MongoDB TTL `RevokedToken` store for logout invalidation
- **bcryptjs** for password hashing
- **express-validator** for server-side request validation
- **Helmet** & **CORS** for HTTP security headers and origin control

### Testing
- **Jest**, **Supertest**, and **MongoDB Memory Server** for automated API, validation, and cross-user isolation tests

---

## Project Architecture

```text
React Frontend (Vite)
   │  HTTP / JSON + Authorization: Bearer <JWT>
   ▼
Express.js REST API
   ├── Security & Parsing Middleware (helmet, cors, express.json)
   ├── Route Layer (/api/auth, /api/tasks, /api/profile)
   ├── Validation Middleware (express-validator)
   ├── Auth Middleware (JWT verify + RevokedToken check + User lookup)
   ├── Controller Layer (Business logic & ownership-constrained queries)
   └── Centralized Error Handler
   │
   ▼
MongoDB (Mongoose ODM)
   ├── users (name, email, hashed password, timestamps)
   ├── tasks (title, description, priority, dueAt, completed, completedAt, userId)
   └── revokedtokens (tokenHash, expiresAt with TTL index)
```

---

## Folder Structure

```text
Personal To-Do App (Web)/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection helpers
│   │   └── env.js                 # Environment variable loading & validation
│   ├── controllers/
│   │   ├── authController.js      # Register, login, logout, current user
│   │   ├── profileController.js   # Get/update profile, change password
│   │   └── taskController.js      # CRUD, status toggle, search/filter, stats
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification & revoked-token check
│   │   ├── errorMiddleware.js     # 404 & centralized error formatter
│   │   └── validateMiddleware.js  # express-validator error formatter
│   ├── models/
│   │   ├── RevokedToken.js        # Logged-out JWT hashes with MongoDB TTL
│   │   ├── Task.js                # Task schema with userId indexes
│   │   └── User.js                # User schema with bcrypt pre-save hook
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── profileRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── api.test.js            # Auth, task, profile & security isolation suite
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── taskStats.js           # Overdue/upcoming/pending/completed classification
│   │   └── token.js               # JWT sign/verify & SHA-256 token hashing
│   ├── .env.example
│   ├── app.js                     # Express app configuration
│   ├── jest.config.js
│   ├── package.json
│   └── server.js                  # Database connection & HTTP server entry
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable modals, badges, cards, route guards
│   │   ├── context/               # AuthContext & ToastContext
│   │   ├── hooks/                 # useTasks data-fetching & mutation hook
│   │   ├── layouts/               # Responsive AppLayout (sidebar + mobile drawer)
│   │   ├── pages/                 # Login, Register, Dashboard, Profile, NotFound
│   │   ├── services/              # Axios client & auth/task/profile API modules
│   │   ├── styles/                # Design system tokens & responsive CSS
│   │   ├── utils/                 # Date formatting & UI helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ (tested with v22.13.0)
- **npm** v9+
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas cluster)

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd "Personal To-Do App (Web)"
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your local MongoDB URI and a strong JWT secret (do not commit `.env`).

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```

---

## MongoDB Configuration

1. **Local MongoDB**: Ensure `mongod` is running on port `27017` and set:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/getfly_todo
   ```
2. **MongoDB Atlas**: Create a cluster, allow your IP in Network Access, and set `MONGODB_URI` to your `mongodb+srv://...` connection string.

---

## Required Environment Variables

### `backend/.env`
| Variable | Description | Example |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/getfly_todo` |
| `JWT_SECRET` | Secret key used to sign JWT tokens (32+ random chars) | `replace_with_a_strong_random_secret` |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS | `http://localhost:5173` |

### `frontend/.env`
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL for backend REST API | `http://localhost:5000/api` |

---

## How to Run the Application

Open two terminals from the project root:

**Terminal 1 — Start Backend API:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Start Frontend Dev Server:**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Automated Tests
```bash
cd backend
npm test
```
The test suite uses `mongodb-memory-server` and `supertest` to verify authentication, task CRUD, overview stats, search/filtering, profile updates, password changes, and cross-user isolation.

---

## Authentication Implementation

1. **Registration (`POST /api/auth/register`)**: Validates name, email, password, and confirmPassword; enforces email uniqueness; hashes the password using `bcryptjs` (12 salt rounds) in a Mongoose pre-save hook; issues a signed JWT.
2. **Login (`POST /api/auth/login`)**: Verifies credentials via `bcrypt.compare` against the stored hash (which has `select: false` so it is never returned in API responses).
3. **Session Validation (`GET /api/auth/me` & `requireAuth` middleware)**: Extracts the `Bearer` token, verifies its JWT signature and expiry, checks that its SHA-256 hash is not in the `RevokedToken` collection, and attaches the authenticated user to `req.user`.
4. **Logout (`POST /api/auth/logout`)**: Records the SHA-256 hash of the active JWT in `RevokedToken` with a MongoDB TTL matching the token's `exp` timestamp so logged-out tokens are immediately rejected by protected endpoints.

---

## Task Ownership & User Privacy

Strict user-level data isolation is enforced on the backend for every task operation:

- Every `Task` document stores `userId` (`ObjectId` referencing `User`, indexed for fast per-user queries).
- **Task Creation**: `userId` is always assigned from `req.user._id` (derived from the verified JWT). Any `userId` supplied in the request body is ignored.
- **Task Retrieval & Filtering**: `GET /api/tasks` queries strictly with `{ userId: req.user._id }`, and dashboard statistics (`pending`, `completed`, `overdue`, `upcoming`) are computed solely from that user's documents.
- **Single Task Read, Update, Status Toggle & Delete**: All single-record operations query with ownership constraints:
  ```js
  Task.findOne({ _id: taskId, userId: req.user._id });
  Task.findOneAndDelete({ _id: taskId, userId: req.user._id });
  ```
- If User B requests, edits, completes, reopens, or deletes a task belonging to User A, the query returns `null` and the API responds with `404 Not Found`, neither modifying the record nor exposing its existence.
