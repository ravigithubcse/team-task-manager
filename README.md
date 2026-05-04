# TaskFlow — Team Task Manager

A full-stack collaborative task management web application built with React + Node.js + PostgreSQL.

![TaskFlow](https://img.shields.io/badge/status-live-brightgreen)

## 🚀 Live Demo

> Deploy to Railway using the steps below and update this URL.

## ✨ Features

- **Authentication** — JWT-based signup/login
- **Project Management** — Create projects, manage members with roles (Admin/Member)
- **Task Management** — Create tasks with title, description, due date, priority, assignee
- **Kanban Board** — Visual task tracking across To Do / In Progress / Done columns
- **Dashboard** — Stats, charts by status and user, overdue task highlights
- **Role-Based Access Control**
  - Admin: full CRUD on tasks, members, projects
  - Member: view & update status of assigned tasks only

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router, Recharts, Lucide |
| Backend | Node.js, Express.js |
| ORM | Sequelize |
| Database | PostgreSQL (Railway) / SQLite (local dev) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Deployment | Railway |

## 📁 Project Structure

```
team-task-manager/
├── backend/
│   └── src/
│       ├── config/database.js
│       ├── models/          # User, Project, ProjectMember, Task
│       ├── controllers/     # authController, projectController, taskController
│       ├── middleware/      # auth.js (JWT verify)
│       ├── routes/          # auth, projects, tasks, dashboard
│       └── server.js
├── frontend/
│   └── src/
│       ├── context/AuthContext.jsx
│       ├── services/api.js
│       ├── components/Layout.jsx
│       └── pages/           # Login, Signup, Dashboard, Projects, ProjectDetail
├── railway.toml
└── README.md
```

## 🏃 Local Development

### Prerequisites
- Node.js >= 18
- npm

### 1. Clone the repository
```bash
git clone https://github.com/ravigithubcse/team-task-manager.git
cd team-task-manager
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
JWT_SECRET=your_secret_key_here
NODE_ENV=development
# Leave DATABASE_URL blank to use local SQLite
```

```bash
npm start
# Backend runs on http://localhost:5000
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

The Vite dev server proxies `/api` requests to `localhost:5000` automatically.

## 🚂 Deploy to Railway

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Create Railway Project
1. Go to [railway.app](https://railway.app) and sign in
2. Click **New Project** → **Deploy from GitHub repo**
3. Select `ravigithubcse/team-task-manager`

### Step 3: Add PostgreSQL
1. In your Railway project, click **New** → **Database** → **PostgreSQL**
2. Railway auto-sets `DATABASE_URL` in your service environment

### Step 4: Set Environment Variables
In the Railway service settings, add:
```
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long
NODE_ENV=production
PORT=5000
```

### Step 5: Deploy
Railway will auto-detect `railway.toml` and:
1. Build the React frontend
2. Install backend dependencies
3. Start the Express server (which serves the frontend from `frontend/dist/`)

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Projects
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/projects` | List my projects | All |
| POST | `/api/projects` | Create project | All |
| GET | `/api/projects/:id` | Get project details | Member+ |
| POST | `/api/projects/:id/members` | Add member | Admin |
| DELETE | `/api/projects/:id/members/:userId` | Remove member | Admin |
| DELETE | `/api/projects/:id` | Delete project | Admin |

### Tasks
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/projects/:projectId/tasks` | List tasks | Member+ |
| POST | `/api/projects/:projectId/tasks` | Create task | Admin |
| PUT | `/api/projects/:projectId/tasks/:taskId` | Update task | Admin/Member* |
| DELETE | `/api/projects/:projectId/tasks/:taskId` | Delete task | Admin |

*Members can only update `status` of their assigned tasks

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get stats & charts data |

## 🗄 Database Schema

```
Users          Projects         ProjectMembers      Tasks
──────         ────────         ──────────────      ─────
id             id               id                  id
name           name             projectId (FK)      title
email          description      userId (FK)         description
password       createdBy (FK)   role                dueDate
createdAt      createdAt        createdAt           priority
updatedAt      updatedAt        updatedAt           status
                                                    projectId (FK)
                                                    assignedTo (FK)
                                                    createdBy (FK)
```

## 👤 Demo Credentials

After deploying, sign up with any email. The first user to create a project becomes its Admin.

---

Built with ❤️ for the Full-Stack Assignment
