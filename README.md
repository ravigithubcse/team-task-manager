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


## 🏗️ Architecture

```mermaid
flowchart TB
    Client["🌐 React 18 + Vite
Kanban Board · Dashboard · Projects · Recharts"]

    subgraph BE["🟢 Node.js / Express.js Backend"]
        B1["🔐 JWT Auth Middleware
/api/auth — signup · login · me"]
        B2["📋 Projects API
CRUD · Member Management · Roles"]
        B3["✅ Tasks API
Create · Assign · Status Update · RBAC"]
        B4["📊 Dashboard API
KPI Stats · Charts Data · Overdue Alerts"]
    end

    subgraph ORM["🗂️ Sequelize ORM"]
        O1["User · Project · ProjectMember · Task"]
    end

    subgraph DB["🗄️ Database"]
        D1["🐘 PostgreSQL 16
(Railway Production)"]
        D2["🧪 SQLite
(Local Development)"]
    end

    Client -->|HTTPS + JWT| B1 & B2 & B3 & B4
    B2 & B3 & B4 --> ORM --> D1
    ORM --> D2

    classDef client fill:#0d47a1,stroke:#42a5f5,color:#e3f2fd
    classDef be fill:#1b5e20,stroke:#66bb6a,color:#e8f5e9
    classDef orm fill:#1a237e,stroke:#7986cb,color:#e8eaf6
    classDef db fill:#3e2723,stroke:#ff8a65,color:#fbe9e7
    class Client client
    class B1,B2,B3,B4 be
    class O1 orm
    class D1,D2 db
```

**Request Flow:**
1. **React 18 SPA** (built with Vite) renders the Kanban board, dashboard charts, and project management views
2. Every API call includes a **JWT Bearer token** verified by Express middleware on all protected routes
3. **Projects API** manages project CRUD and role assignment — Admins control membership, Members get read access
4. **Tasks API** enforces RBAC: Admins can create/assign/delete tasks; Members can only update status of their own tasks
5. **Dashboard API** aggregates KPI stats (total/pending/overdue tasks) and chart data using Sequelize queries
6. **Sequelize ORM** provides model-level abstractions for User, Project, ProjectMember, and Task with associations
7. **PostgreSQL** (via Railway) handles all production data with `DATABASE_URL` injected via environment variable
8. **SQLite** runs locally with zero setup — just `npm start`, no Docker or external DB required

---

## 👤 Demo Credentials

After deploying, sign up with any email. The first user to create a project becomes its Admin.

---

Built with ❤️ for the Full-Stack Assignment
