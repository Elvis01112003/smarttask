# AI Guidance File — SmartTask
> This file documents how Claude AI was used during the development of SmartTask.
> It includes prompting rules, constraints, coding standards, and agent instructions.

---

## 🤖 AI Agent Role

Claude was used as a **full-stack development assistant** throughout this project.
Its responsibilities included:
- Generating boilerplate code for Flask routes and React components
- Designing the database schema and SQLAlchemy models
- Writing AI prompt logic for prioritization, suggestions, and summaries
- Debugging errors and suggesting fixes
- Writing the README and technical documentation

---

## 📋 Prompting Rules

### Rule 1 — Be Specific About Stack
Always specify the exact tech stack in every prompt to avoid wrong suggestions.

**Example prompt used:**
```
"Using Python Flask with Flask-SQLAlchemy and SQLite, create a REST API
endpoint that returns all tasks filtered by status and tag query parameters.
Use a Task model with fields: id, title, description, status, priority,
due_date, ai_priority, ai_reason, created_at, updated_at."
```

### Rule 2 — Ask for One Thing at a Time
Break large features into small focused prompts.

**Example prompts used:**
```
"Create the SQLAlchemy Task model only — no routes yet."
"Now create the GET /api/tasks route using the model we just defined."
"Now add filtering by status and tag to that route."
```

### Rule 3 — Always Specify Output Format
When asking Claude to generate AI prompt logic, always specify the exact
JSON format expected back from the AI model.

**Example prompt used:**
```
"Write a Flask route that sends tasks to an AI model and expects back
a JSON array in this exact format:
[{"id": 1, "score": 85, "reason": "Due tomorrow"}]
Include error handling for malformed JSON responses."
```

### Rule 4 — Ask for Explanations
After generating code, ask Claude to explain key decisions.

**Example prompt used:**
```
"Explain why you used a many-to-many relationship for tasks and tags
instead of storing tags as a comma-separated string in the Task model."
```

### Rule 5 — Iterative Refinement
Use follow-up prompts to improve generated code.

**Example prompts used:**
```
"This works but the CSS looks generic. Make it look more professional
with a dark theme using CSS variables."

"The AI prioritization works but only scores tasks individually.
Refactor it to analyze all tasks together in one API call so it
can reason about relative urgency."
```

---

## ⚙️ Coding Standards Enforced via AI Prompts

When asking Claude to generate code, these standards were enforced:

### Python / Flask
- All routes must have error handling with try/except
- Database sessions must always be committed or rolled back
- No raw SQL — use SQLAlchemy ORM only
- Environment variables for all secrets — never hardcode API keys
- Print errors to console for debugging: `print("ERROR:", e)`

### React
- Use functional components with hooks only — no class components
- Use CSS Modules for styling — no inline styles
- All API calls go through `utils/api.js` — never call axios directly in components
- Loading states must be shown for all async operations
- Errors must be caught with try/catch in all async functions

### General
- No unused imports
- Consistent naming: snake_case for Python, camelCase for JavaScript
- All AI endpoints return consistent JSON: `{"message": "...", "data": ...}`

---

## 🧠 AI Prompt Templates Used

### Template 1 — Generate a Flask Route
```
Create a Flask route for [METHOD] [/endpoint].
It should [description of what it does].
Use the following SQLAlchemy models: [model details].
Return JSON in this format: [expected response format].
Include error handling.
```

### Template 2 — Generate a React Component
```
Create a React functional component called [ComponentName].
It receives these props: [prop list].
It should display [description].
Use CSS Modules for styling with a dark theme.
Use these colors: background #161b27, accent #6366f1, text #e2e8f0.
```

### Template 3 — Debug an Error
```
I'm getting this error: [error message]
In this code: [code snippet]
The expected behavior is: [what should happen]
What is causing this and how do I fix it?
```

### Template 4 — AI Feature Prompt Design
```
Write a prompt for [Gemini/Claude] that:
- Takes [input data] as JSON
- Returns [output format] as JSON
- Considers [factors to analyze]
- Responds with ONLY valid JSON, no markdown, no extra text
Include instructions to handle edge cases.
```

---

## 🚧 Constraints Given to AI

These constraints were explicitly stated in prompts to prevent bad suggestions:

| Constraint | Reason |
|---|---|
| "Do not use raw SQL" | Keep code portable across databases |
| "Do not use class components" | Modern React uses hooks only |
| "Do not use inline styles" | CSS Modules for maintainability |
| "Do not install new packages without asking" | Keep dependencies minimal |
| "Always use try/except around AI calls" | AI APIs can fail unexpectedly |
| "Never put API keys in code" | Security best practice |
| "Keep all AI calls in the backend" | Never expose API keys to frontend |

---

## 📁 Files Where AI Was Most Helpful

| File | AI Contribution |
|---|---|
| `backend/database.py` | Generated full SQLAlchemy models and relationships |
| `backend/app.py` | Generated all Flask routes and AI endpoint logic |
| `frontend/src/components/TaskModal.js` | Generated form logic and AI suggestion panel |
| `frontend/src/components/TaskCard.js` | Generated card layout with priority badges |
| `frontend/src/index.css` | Generated CSS variable system and dark theme |
| `README.md` | Generated full documentation structure |

---

## ✅ How AI Output Was Validated

Every piece of AI-generated code was validated by:

1. **Running it** — does it execute without errors?
2. **Testing manually** — does it behave as expected?
3. **Reading it** — do I understand what every line does?
4. **Modifying it** — can I change it to fit the exact need?

AI was treated as a **pair programmer**, not an autonomous agent.
All final decisions were made by the developer.

---

## 💡 Key Lessons About AI-Assisted Development

1. **Specific prompts get specific results** — vague prompts produce generic code
2. **Always validate AI output** — AI can generate plausible but incorrect code
3. **Use AI for boilerplate, think yourself for architecture** — AI is great at
   repetitive patterns but the developer must design the overall system
4. **Iterative prompting works better than one big prompt** — build incrementally
5. **Ask AI to explain its code** — this reveals hidden assumptions and bugs
