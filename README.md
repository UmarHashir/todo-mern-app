# Todo App — MERN Task Manager

A full-stack task management app built with the MERN stack (MongoDB, Express.js, React, Node.js). Add, edit, complete, filter, and delete tasks through a React frontend backed by a REST API.

**Live demo:** https://todo-mern-app-theta.vercel.app/

> **Public demo note:** The live demo uses one shared task list — every visitor sees and can modify the same tasks. It is a portfolio demo, not a private productivity tool. The app labels itself as a public demo and includes a **Reset demo** button that restores the three starter tasks. Do not enter private information. For a production version, per-user authentication (for example JWT-based accounts, as in the Notes App project) is the right next step.

## Features

- Create tasks with input validation (non-empty, max 200 characters)
- Inline editing: Edit button per task, Save/Cancel, Enter to save, Esc to cancel
- Mark tasks complete/active with a checkbox
- Delete tasks, plus one-click "Clear completed"
- Filters: All / Active / Completed, with live total, pending, and completed counts
- Loading, error (with retry), and empty states
- Public-demo safeguards: demo notice, starter tasks seeded automatically when the list is empty, and a Reset demo action
- REST API with JSON error responses and proper status codes (201, 400, 404)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Axios, plain CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Deployment | Vercel (frontend), hosted Node service (backend) |

## Project Structure

```
todo-mern-app/
├── backend/
│   ├── config/        # MongoDB connection
│   ├── controllers/   # Todo request handlers + validation
│   ├── models/        # Mongoose Todo schema
│   ├── routes/        # /todos routes
│   ├── test/          # API tests (node --test + in-memory MongoDB)
│   └── server.js      # Express app (exported for tests)
└── frontend/
    ├── src/
    │   ├── api/       # Axios API client
    │   ├── components/# TodoForm, TodoItem
    │   └── App.jsx    # State, filters, counts
    └── vercel.json    # SPA fallback rewrites
```

## Local Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

Environment variables (`backend/.env`):

| Name | Required | Purpose |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `PORT` | No | API port (defaults to `5000`) |
| `CLIENT_URLS` | No | Extra comma-separated browser origins allowed by CORS |

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

Environment variables (`frontend/.env`):

| Name | Required | Purpose |
|---|---|---|
| `VITE_API_URL` | In production | Backend origin, e.g. `http://localhost:5000` locally (no trailing `/todos`). Defaults to `http://localhost:5000` when unset. |

Then open the Vite URL (usually http://localhost:5173). The backend already allows that origin via CORS.

### Tests

```bash
cd backend
npm test
```

Tests run the real Express app against an in-memory MongoDB (`mongodb-memory-server`), so no local database is needed.

## API Endpoints

Base path: `/todos`

| Method | Endpoint | Description | Body |
|---|---|---|---|
| GET | `/todos` | List tasks (seeds starter tasks if empty) | — |
| POST | `/todos` | Create a task | `{ "text": "..." }` |
| PATCH | `/todos/:id` | Update text and/or completed state | `{ "text": "...", "completed": true }` (either field) |
| PUT | `/todos/:id` | Toggle completion (legacy, kept for compatibility) | — |
| DELETE | `/todos/:id` | Delete a task | — |
| POST | `/todos/reset-demo` | Replace all tasks with the 3 starter demo tasks | — |
| GET | `/health` | Health check | — |

Validation: text must be a non-empty string of at most 200 characters; invalid ids return `400`, missing tasks return `404`, and validation errors return JSON `{ "message": "..." }`.

## Deployment Notes

- **Frontend (Vercel):** set the project root to `frontend/`. `frontend/vercel.json` rewrites all routes to `index.html` so deep links and refreshes work. Set `VITE_API_URL` in Vercel to the deployed backend origin.
- **Backend:** deploy `backend/` to a Node host, set `MONGO_URI` (and `PORT` if the host requires it). The live frontend origin is already allowed by CORS; add preview/staging origins via `CLIENT_URLS` if needed.
- Never commit `.env` files — they are gitignored; use the `.env.example` files as templates.

## Author

Umar Hashir — Full Stack Developer
GitHub: https://github.com/UmarHashir
