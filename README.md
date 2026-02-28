# SmartTask — AI-Powered Task Manager

> A full-stack task management app that uses Claude AI to intelligently prioritize your work, suggest subtasks, and generate daily productivity summaries.


## 🧠 What It Does

SmartTask is a Kanban-style task manager enhanced with three Claude-powered AI features:

| Feature | Description |
|---|---|
| **AI Prioritize** | Analyzes all open tasks together — considering due dates, priority, and context — and assigns each a 1–100 urgency score with a one-line reason |
| **AI Suggest** | When creating/editing a task, Claude breaks it into actionable subtasks and gives time estimates + productivity tips |
| **Daily Summary** | A motivating 2–3 sentence summary of your workday: what's done, what's urgent, what's overdue |

---

## 🏗 Architecture

```
smarttask/
├── backend/              # Python + Flask API
│   ├── app.py            # Routes + AI endpoints
│   ├── database.py       # SQLAlchemy models
│   ├── requirements.txt
│   └── seed.py           # Demo data
│
└── frontend/             # React SPA
    └── src/
        ├── App.js              # Root state, filter logic
        ├── utils/api.js        # Axios API client
        └── components/
            ├── Sidebar.js      # Status/tag filter nav
            ├── Header.js       # Actions bar
            ├── TaskBoard.js    # Kanban + list views
            ├── TaskCard.js     # Individual task card
            ├── TaskModal.js    # Create/edit + AI suggest panel
            └── AISummary.js    # AI summary banner
```

### Data Model (SQLite)

```sql
Task: id, title, description, status, priority, due_date,
      ai_priority (0-100), ai_reason, created_at, updated_at

Tag:  id, name (unique)

task_tags: task_id, tag_id   -- many-to-many join table
```

---

## ⚙️ Tech Stack

| Layer | Tech | Why |
|---|---|---|
| **API** | Flask 3 | Lightweight, fast to write, great ecosystem |
| **ORM** | Flask-SQLAlchemy | Declarative models, migrations-ready |
| **Database** | SQLite | Zero-config for local dev; swap for Postgres in prod |
| **AI** | Anthropic Claude (`claude-sonnet-4-20250514`) | Best reasoning for structured JSON + free-form summaries |
| **Frontend** | React 18 | Component model maps perfectly to task/card hierarchy |
| **Styling** | CSS Modules | Scoped, no conflicts, no extra build config |
| **HTTP** | Axios | Cleaner than fetch, built-in base URL |

---

## 🔑 Key Technical Decisions

### 1. Batch AI Prioritization
Rather than calling Claude per-task, **all open tasks are sent in one prompt**. This lets Claude reason about *relative* urgency (e.g. "Task A is due tomorrow AND blocks Task B") and keeps API costs minimal. The prompt enforces JSON output for deterministic parsing.

### 2. SQLite → Postgres migration path
SQLAlchemy's `DATABASE_URI` environment variable means swapping to Postgres requires changing one line and running `flask db upgrade`. No app code changes needed.

### 3. Structured AI outputs
All three AI endpoints use **explicit JSON schemas in the prompt** with `"Respond ONLY with..."` to prevent hallucinated freeform text from breaking `json.loads()`. A try/catch wraps each parse.

### 4. Frontend filter architecture
Filters live in `App.js` state and are passed as query params to the Flask API — the server does the filtering, not the client. This keeps the frontend stateless and scales to large task lists.

### 5. Optimistic UX, no WebSockets
Task status changes call the API and immediately re-fetch. Simple, reliable, and avoids the complexity of sockets for a single-user app.

---

## 🚀 Setup

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Create .env from template
cp .env.example .env
# Add your ANTHROPIC_API_KEY

# (Optional) seed with demo data
python seed.py

python app.py
# → Running on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start
# → Running on http://localhost:3000
```

The React dev server proxies `/api` requests to Flask on port 5000.

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks (filter: `?status=todo&tag=design`) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tags` | List all tags |
| POST | `/api/ai/prioritize` | AI-score all open tasks |
| POST | `/api/ai/suggest` | Get subtasks + tips for a task |
| GET | `/api/ai/summarize` | Daily summary + stats |

---

## ⚠️ Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Claude returns malformed JSON | `try/except json.loads` on all AI endpoints; fallback to empty suggestions |
| API key exposed in frontend | All AI calls go through the Flask backend — key never leaves the server |
| SQLite write contention | Acceptable for single-user; Postgres for multi-user |
| AI priority staleness | Scores persist in DB; UI shows "last prioritized" timestamp (extension idea) |

---

## 🔭 Extension Roadmap

1. **Auth** — Flask-Login + JWT for multi-user support
2. **Postgres** — One env var change, run `flask db upgrade`
3. **Drag-and-drop Kanban** — `@dnd-kit/core` for native DnD
4. **Real-time sync** — Flask-SocketIO broadcasts updates to all clients
5. **Email reminders** — Celery + Redis task queue for due-date alerts
6. **AI chat** — "Ask Claude about your tasks" free-form chat panel
7. **Sprint planning** — Claude groups tasks into weekly sprints by capacity
8. **Recurring tasks** — RRULE-based recurrence stored in DB

---

## 🤖 AI Usage in Development

This project was built with AI assistance for:
- Boilerplate reduction (model definitions, route scaffolding)
- CSS module patterns for dark-mode design system
- Prompt engineering for reliable JSON output from Claude
- Edge case handling in date formatting and status transitions


[def]: ss.png