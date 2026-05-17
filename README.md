# Mini Service Request Board

A full-stack web app where clients can post service requests and providers can browse, accept, and work on them. Includes an admin panel for managing users and requests.

Built for the GlobalTNA Full-Stack Developer Intern assessment.

## Tech Stack

- **Frontend:** Next.js 14 (App Router)
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT (jsonwebtoken + bcryptjs)
- **Styling:** Plain CSS

## Project Structure

```
backend/              Express API server
  server.js           Entry point
  models/             Mongoose schemas (User, JobRequest)
  routes/             REST API routes (auth, jobs, admin)
  middleware/         Error handling, JWT auth middleware
  seed.js             Sample data seeder

frontend/             Next.js app
  app/                App Router pages (login, register, admin, new, jobs/[id])
  components/         Reusable UI components (NavBar, JobCard, FilterBar)
  context/            React context (AuthContext)
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally (or Atlas connection string)

### Environment Variables

Create a `.env` file in `backend/` (optional — defaults work locally):

| Variable    | Default                          | Description            |
| ----------- | -------------------------------- | ---------------------- |
| `PORT`      | `4000`                           | Express server port    |
| `MONGO_URI` | `mongodb://localhost:27017/globaltna` | MongoDB connection URI |
| `JWT_SECRET`| `globaltna-secret-key-2024`      | JWT signing secret     |

Create a `.env.local` file in `frontend/` (optional):

| Variable              | Default                   | Description              |
| --------------------- | ------------------------- | ------------------------ |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000`    | Express API base URL     |

### Install & Run

**Backend**

```bash
cd backend
npm install
npm run seed    # insert sample jobs + test users
npm run dev     # starts on :4000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev     # starts on :3000
```

Open http://localhost:3000 in your browser.

### Test Accounts (after seeding)

| Role     | Email              | Password      |
| -------- | ------------------ | ------------- |
| Client   | client@test.com    | password123   |
| Provider | provider@test.com  | password123   |
| Admin    | admin@test.com     | password123   |

## API Endpoints

### Auth

| Method   | Path                | Auth     | Description                  |
| -------- | ------------------- | -------- | ---------------------------- |
| `POST`   | `/api/auth/register`| No       | Register a new user          |
| `POST`   | `/api/auth/login`   | No       | Login, returns JWT token     |
| `GET`    | `/api/auth/me`      | Bearer   | Get current user info        |

### Jobs

| Method   | Path                   | Auth     | Description                     |
| -------- | ---------------------- | -------- | ------------------------------- |
| `GET`    | `/api/jobs`            | No       | List all jobs (filters: `?category=Plumbing&status=Open`) |
| `GET`    | `/api/jobs/:id`        | No       | Get a single job                |
| `POST`   | `/api/jobs`            | Bearer   | Create a new job                |
| `PATCH`  | `/api/jobs/:id`        | Bearer   | Update job status               |
| `POST`   | `/api/jobs/:id/accept` | Bearer   | Accept a job (provider only)    |
| `DELETE` | `/api/jobs/:id`        | Bearer   | Delete a job (owner or admin)   |

### Admin (admin role only)

| Method   | Path                    | Auth     | Description                |
| -------- | ----------------------- | -------- | -------------------------- |
| `GET`    | `/api/admin/users`      | Bearer   | List all users             |
| `GET`    | `/api/admin/jobs`       | Bearer   | List all jobs with creator/assignee |
| `DELETE` | `/api/admin/users/:id`  | Bearer   | Delete a user              |
| `DELETE` | `/api/admin/jobs/:id`   | Bearer   | Delete a job               |

All responses are JSON. Uses standard HTTP status codes (200, 201, 400, 401, 403, 404, 500).

## Features

- User registration and login (JWT-based authentication)
- Role-based access: client, provider, admin
- Clients can create and manage their own service requests
- Providers can browse open requests and accept them
- Accepted requests show the provider name to the client
- Admin panel to view and manage all users and all requests
- View all service requests with category/status filter
- Change job status (Open / In Progress / Closed)
- Seed script with 3 test users and 7 sample jobs
