<div align="center">

# TaskFlow — Personal To-Do App

**A full-stack personal task management web application built for the GetFly Technologies Internship Assignment.**

[![Release](https://img.shields.io/badge/release-v1.0.0-4f46e5?style=flat-square)](https://github.com/AryanKhandare/Personal-To-Do-App-Web-/releases)
[![React](https://img.shields.io/badge/React-18.3-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express.js-4.21-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8.9-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Tests](https://img.shields.io/badge/backend_tests-7%2F7_passing-059669?style=flat-square)](#-testing--validation)

[About](#-about) • [Features](#-key-features) • [Packages](#-tech-stack--packages) • [API Reference](#-rest-api-reference) • [Security](#-user-data-isolation--security) • [Setup](#-installation--setup) • [Release](#-release-notes) • [Contributors](#-contributors)

</div>

---

## 📖 About

**TaskFlow** is a multi-user personal productivity web application built with **React.js**, **Node.js**, **Express.js**, and **MongoDB**. Every user gets an isolated personal workspace where they can create, track, filter, complete, and manage tasks with due dates, times, and priority levels.

### Design & Engineering Focus
- **Strict Personal Scope**: Built strictly around individual task ownership—no admin roles, task sharing, or team collaboration features.
- **Backend-Enforced Privacy**: Every task query and mutation is scoped on the server to the authenticated JWT user (`userId: req.user._id`).
- **Clean SaaS Interface**: Responsive desktop sidebar, mobile slide-over drawer, interactive overview cards, loading skeletons, toast feedback, and accessible modals.

---

## ✨ Key Features

| Area | Capabilities |
|---|---|
| **User Accounts** | Registration, login, logout with server-side JWT revocation, persistent session bootstrap, and password visibility toggles |
| **Task Management** | Create, view full details, edit, delete (with confirmation dialog), mark completed, and reopen completed tasks |
| **Task Details** | Title, description (up to 2,000 chars), priority (`low`, `medium`, `high`), and exact due date & time (`dueAt`) |
| **Live Overview Dashboard** | Real-time counts computed from MongoDB for **Pending**, **Completed**, **Overdue**, and **Upcoming** tasks |
| **Search, Filter & Sort** | Debounced search (title & description), status filters, priority filters, and sorting by due date, priority, or creation date |
| **Profile & Security** | View profile details, update name/email (with duplicate-email protection), and change password after verifying the current password |
| **Responsive UX** | Desktop sidebar + mobile topbar/drawer, skeleton loaders, inline validation, empty/error states, and toast notifications |

---

## 📦 Tech Stack & Packages

### Frontend (`frontend/package.json`)
| Package | Version | Purpose |
|---|---|---|
| `react` / `react-dom` | `^18.3.1` | Component UI & rendering |
| `react-router-dom` | `^6.28.0` | Client-side routing & protected/public route guards |
| `axios` | `^1.7.9` | HTTP client with JWT request & `401` response interceptors |
| `lucide-react` | `^0.469.0` | Consistent vector iconography |
| `vite` / `@vitejs/plugin-react` | `^6.0.11` / `^4.3.4` | Fast dev server, API proxy, and production bundler |

### Backend (`backend/package.json`)
| Package | Version | Purpose |
|---|---|---|
| `express` | `^4.21.2` | REST API framework & routing |
| `mongoose` | `^8.9.5` | MongoDB ODM, schema validation, and compound indexes |
| `jsonwebtoken` | `^9.0.2` | Signed JWT access token generation & verification |
| `bcryptjs` | `^2.4.3` | Password hashing (12 salt rounds) & comparison |
| `express-validator` | `^7.2.1` | Server-side request body & query validation |
| `helmet` | `^8.0.0` | HTTP security headers |
| `cors` | `^2.8.5` | Cross-origin resource sharing configuration |
| `dotenv` | `^16.4.7` | Environment variable management |

### Dev & Testing Packages
| Package | Version | Purpose |
|---|---|---|
| `jest` | `^29.7.0` | Automated test runner |
| `supertest` | `^7.0.0` | HTTP endpoint integration & security testing |
| `mongodb-memory-server` | `^10.1.4` | Ephemeral real MongoDB instance for isolated test runs |
| `nodemon` | `^3.1.9` | Backend hot-reload during development |

---

## 🏗 Project Architecture

```text
React Frontend (Vite + React Router + Axios)
   │  JSON over HTTP + Authorization: Bearer <JWT>
   ▼
Express.js REST API
   ├── Security & Parsing   → helmet, cors, express.json
   ├── Validation Layer     → express-validator + validateMiddleware
   ├── Auth Middleware      → JWT verify + RevokedToken check + User lookup
   ├── Controllers          → authController, taskController, profileController
   └── Error Middleware     → 404 handler & centralized JSON error responses
   │
   ▼
MongoDB (Mongoose ODM)
   ├── users                → name, email (unique), password (bcrypt, select: false), timestamps
   ├── tasks                → title, description, priority, dueAt, completed, completedAt, userId
   └── revokedtokens        → tokenHash (unique), expiresAt (MongoDB TTL index)
```

---

## 🔌 REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`, `confirmPassword`) and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT |
| `POST` | `/api/auth/logout` | Protected | Revoke current JWT in `RevokedToken` collection |
| `GET` | `/api/auth/me` | Protected | Fetch currently authenticated user profile |

### Tasks (`/api/tasks`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/tasks` | Protected | Create task owned by `req.user._id` |
| `GET` | `/api/tasks` | Protected | List user's tasks with `status`, `priority`, `search`, `sort` & computed `stats` |
| `GET` | `/api/tasks/:id` | Protected | Retrieve single task (ownership-verified) |
| `PUT` / `PATCH` | `/api/tasks/:id` | Protected | Update task fields (ownership-verified) |
| `PATCH` | `/api/tasks/:id/status` | Protected | Mark completed or reopen task (`{ completed: boolean }`) |
| `DELETE` | `/api/tasks/:id` | Protected | Delete task permanently (ownership-verified) |

### Profile (`/api/profile`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/profile` | Protected | Retrieve authenticated user profile |
| `PUT` | `/api/profile` | Protected | Update `name` and `email` |
| `PUT` | `/api/profile/password` | Protected | Verify `currentPassword` and update password |

---

## 🔒 User Data Isolation & Security

Strict user-level data isolation is enforced on the backend for every private endpoint:

1. **JWT Authentication & Logout Revocation**: All `/api/tasks` and `/api/profile` routes require a valid `Bearer` token via `requireAuth`. Logged-out tokens are hashed (SHA-256) and stored in `RevokedToken` with a MongoDB TTL index matching token expiration so revoked tokens are rejected immediately.
2. **Server-Assigned Ownership**: On `POST /api/tasks`, `userId` is always set from `req.user._id` (decoded from the verified JWT). Any `userId` supplied in the request body is ignored.
3. **Ownership-Constrained Queries**: Every read, update, status toggle, and delete filters by both `_id` and `userId`:
   ```js
   Task.findOne({ _id: taskId, userId: req.user._id });
   Task.findOneAndDelete({ _id: taskId, userId: req.user._id });
   ```
   Cross-user access attempts return `404 Task not found`, preventing unauthorized reads or mutations without leaking record existence.
4. **Status Classification Logic**:
   - **Completed**: `task.completed === true` (never counted as overdue or upcoming).
   - **Overdue**: `!task.completed` and `dueAt < now`.
   - **Upcoming**: `!task.completed` and `dueAt >= now`.
   - **Pending**: `!task.completed` (`overdue + upcoming`).

---

## 📁 Folder Structure

```text
Personal To-Do App (Web)/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection & disconnection helpers
│   │   └── env.js                 # Environment variable loading & startup validation
│   ├── controllers/
│   │   ├── authController.js      # Register, login, logout, current user
│   │   ├── profileController.js   # Profile view/update & password change
│   │   └── taskController.js      # Task CRUD, status updates, filters & stats
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification & revoked-token check
│   │   ├── errorMiddleware.js     # 404 & centralized error handler
│   │   └── validateMiddleware.js  # express-validator response formatter
│   ├── models/
│   │   ├── RevokedToken.js        # TTL-indexed revoked JWT hashes
│   │   ├── Task.js                # Task schema & compound user indexes
│   │   └── User.js                # User schema with bcrypt hashing hook
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── profileRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── api.test.js            # Auth, task, profile & user isolation test suite
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── taskStats.js           # Overdue/upcoming/pending/completed classification
│   │   └── token.js               # JWT sign/verify & SHA-256 hashing
│   ├── .env.example
│   ├── app.js                     # Express application setup
│   ├── jest.config.js
│   ├── package.json
│   └── server.js                  # Server bootstrap & graceful shutdown
├── frontend/
│   ├── src/
│   │   ├── components/            # Modals, badges, skeletons, confirm dialog, guards
│   │   ├── context/               # AuthContext & ToastContext
│   │   ├── hooks/                 # useTasks state & API hook
│   │   ├── layouts/               # Responsive AppLayout (sidebar + mobile drawer)
│   │   ├── pages/                 # Login, Register, Dashboard, Profile, NotFound
│   │   ├── services/              # Axios instance & API service modules
│   │   ├── styles/                # Design system CSS variables & responsive rules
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

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** v18+ (tested with v22.13.0)
- **npm** v9+
- **MongoDB** (local Community Server or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the Repository
```bash
git clone https://github.com/AryanKhandare/Personal-To-Do-App-Web-.git
cd Personal-To-Do-App-Web-
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and configure your environment variables:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend HTTP port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGODB_URI` | Local MongoDB or Atlas URI | `mongodb://127.0.0.1:27017/getfly_todo` |
| `JWT_SECRET` | Random secret key (32+ chars) | Generate via `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | JWT expiration window | `7d` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s) | `http://localhost:5173` |

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
In `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the Application
Open two terminals from the repository root:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend App (http://localhost:5173)
cd frontend
npm run dev
```

---

## 🧪 Testing & Validation

Run the automated backend integration and security suite:
```bash
cd backend
npm test
```

Verified coverage in [`backend/tests/api.test.js`](backend/tests/api.test.js) (7/7 tests passing):
- User registration, bcrypt password hashing, duplicate email rejection (`409`), login, invalid credentials (`401`), and logout token revocation (`401` on reuse).
- Full task CRUD lifecycle, completion/reopen transitions, search, filtering, and real-time overview counts.
- Strict cross-user isolation: verifies User B cannot view, edit, complete, reopen, or delete User A's tasks (`404`) and that spoofed `userId` payloads are ignored.
- Profile viewing, updating name/email, and changing account password.

Build the frontend production bundle:
```bash
cd frontend
npm run build
```

---

## 🏷 Release Notes

### `v1.0.0` — Initial Production Release
- Complete React.js + Express.js + MongoDB personal to-do application.
- JWT authentication with `bcryptjs` password hashing and server-side logout token revocation.
- Dynamic task overview dashboard (`Pending`, `Completed`, `Overdue`, `Upcoming`) with search, filters, and sorting.
- Ownership-constrained backend APIs with automated Jest + Supertest verification.
- Responsive desktop and mobile UI with profile and password management.

---

## 👥 Contributors

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/AryanKhandare">
        <img src="https://github.com/AryanKhandare.png" width="80px;" alt="Aryan Khandare"/><br />
        <sub><b>Aryan Khandare</b></sub>
      </a><br />
      <sub>Full-Stack Developer</sub>
    </td>
  </tr>
</table>
