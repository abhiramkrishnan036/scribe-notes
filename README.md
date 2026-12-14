# Scribe

A beginner-friendly full-stack CRUD notes application built with Node.js, Express, SQLite, EJS, and CSS.

## Features

- **Full CRUD**: Create, read, update, and delete notes from the web interface.
- **REST API**: JSON endpoints under `/api/notes` with input validation and parameterized SQL queries.
- **SQLite Persistence**: Automatic database and table initialization in `scribe.db`.
- **Database Seeding**: Idempotent seed script (`npm run seed`) that adds 5 sample notes without duplicating data or removing existing user notes.

## Technology Stack

- **Node.js**: JavaScript runtime for the backend server (uses built-in `fetch` and `node:sqlite` on Node.js 24+).
- **Express**: Minimal, widely used web framework for routing, middleware, and REST APIs.
- **Built-in `node:sqlite`**: Zero-dependency SQLite support via `DatabaseSync`, avoiding native C++ build steps while keeping queries synchronous and easy to read.
- **EJS**: Lightweight server-side HTML templating that keeps HTML familiar for beginners.
- **CSS**: Plain, responsive stylesheet (`public/styles.css`) with no build step or CSS framework required.

## Rendering Choice: Server-Rendered EJS

Scribe renders HTML pages on the server using **EJS** (`GET /`, `GET /notes/new`, `GET /notes/:id/edit`) while using the REST API (`/api/notes`) for data operations.

**Benefits:**
- Simple mental model with no frontend bundler, transpiler, or client-side router.
- Fast initial page load with ready-to-display HTML.
- Minimal dependencies (`express` and `ejs` only).

**Trade-offs vs. a Client-Side SPA (e.g., React/Vue):**
- Navigating between pages triggers full-page reloads rather than instant client-side transitions.
- Rich interactive state (live filtering, drag-and-drop, offline caching) is harder to scale compared to a dedicated SPA.

## Installation & Setup

**Prerequisites:** Node.js (v22.5+ / v24+ with `node:sqlite` support) and npm.

1. Install dependencies:
   ```bash
   npm install
   ```
2. *(Optional)* Seed the database with 5 sample notes:
   ```bash
   npm run seed
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open http://localhost:3000/ in your browser.

## Available Commands

| Command | Description |
| --- | --- |
| `npm install` | Installs `express` and `ejs`. |
| `npm start` | Starts the Express server on port `3000` (or `process.env.PORT`). |
| `npm run seed` | Inserts 5 sample notes into `scribe.db` if not already present. |

## Pages & API Endpoints

### Web Pages
- `GET /` — Notes dashboard (newest first, with **+ Create Note**, **Edit**, and **Delete** actions).
- `GET /notes/new` — Create Note form.
- `GET /notes/:id/edit` — Edit Note form (returns `404` if the note does not exist).
- `GET /hello` — Health/greeting route returning `Hello from Scribe!`.

### REST API
- `GET /api/notes` — List all notes (newest first).
- `POST /api/notes` — Create a note (`{ "title": "...", "body": "..." }`). Returns `201` or `400`.
- `GET /api/notes/:id` — Retrieve a single note. Returns `200` or `404`.
- `PUT /api/notes/:id` — Update `title` and `body` for a note. Returns `200`, `400`, or `404`.
- `DELETE /api/notes/:id` — Delete a note. Returns `200` or `404`.

## Database Schema

Defined in `db.js` and stored in `scribe.db`:

```sql
CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

## Project Structure

```text
Scribe/
├── public/
│   └── styles.css       # Responsive dashboard and form styles
├── views/
│   ├── index.ejs        # Notes dashboard
│   ├── new.ejs          # Create note form
│   └── edit.ejs         # Edit note form (and 404 state)
├── db.js                # SQLite connection and table initialization
├── seed.js              # Idempotent database seed script
├── server.js            # Express app, page routes, and REST API
├── package.json         # Project metadata, dependencies, and scripts
└── scribe.db            # SQLite database file (auto-created on first run)
```

## Testing

1. **Browser UI**:
   - Visit http://localhost:3000/ to view notes.
   - Click **+ Create Note** (`/notes/new`), test empty-field validation, and save a new note.
   - Click **Edit** (`/notes/:id/edit`) to update a note, and **Delete** to test confirmation cancellation and deletion.
2. **REST API (PowerShell)**:
   ```powershell
   # List notes
   Invoke-RestMethod -Uri "http://localhost:3000/api/notes"

   # Create a note
   Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/notes" -ContentType "application/json" -Body '{"title":"Test","body":"Hello Scribe"}'

   # Update note 1
   Invoke-RestMethod -Method Put -Uri "http://localhost:3000/api/notes/1" -ContentType "application/json" -Body '{"title":"Updated","body":"Updated body"}'

   # Delete note 1
   Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/api/notes/1"
   ```
