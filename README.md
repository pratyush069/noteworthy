# Noteworthy

A full-stack notes / mini-blog app. React (Vite) frontend + Express REST API backend, with JSON-file storage so it runs instantly with no database setup.

**Stack:** HTML · CSS · JavaScript · React · Node.js · Express

## Features
- Create, edit, and delete notes (CRUD)
- Tag notes (comma-separated), shown as colored dots in the note list
- Live search across title and content
- Autosave — edits save ~600ms after you stop typing, with a status pill
- Two-pane layout: note list on the left, editor on the right

## Project structure
```
noteworthy/
├── backend/           Express API (port 5001)
│   ├── server.js
│   └── data/notes.json   ← stores notes as JSON
└── frontend/           React app via Vite (port 5173)
    └── src/
        ├── App.jsx
        └── components/
            ├── Sidebar.jsx   (search + note list)
            └── Editor.jsx    (title / tags / content)
```

## Run it locally

**1. Backend**
```bash
cd backend
npm install
npm start
```
Runs at `http://localhost:5001`. Health check: `http://localhost:5001/api/health`.

**2. Frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173` and proxies `/api` requests to the backend.

Open `http://localhost:5173` — click **+ New** to write your first note.

## API reference

| Method | Route                     | Description                              |
|--------|----------------------------|--------------------------------------------|
| GET    | `/api/notes`               | List notes (supports `?q=` search, `?tag=`) |
| GET    | `/api/notes/:id`           | Get a single note                          |
| POST   | `/api/notes`               | Create a note `{ title, content, tags }`   |
| PUT    | `/api/notes/:id`           | Update a note (any fields)                 |
| DELETE | `/api/notes/:id`           | Delete a note                              |

`tags` can be sent as an array or a comma-separated string — the API normalizes it either way.

## Pushing this to your own GitHub

From the `noteworthy` folder:
```bash
git init
git add .
git commit -m "Initial commit: Noteworthy full-stack app"
git branch -M main
git remote add origin https://github.com/<your-username>/noteworthy.git
git push -u origin main
```
Create the empty repo first at https://github.com/new (name it `noteworthy`, don't add a README there), then run the commands above.

## Optional upgrade: real database
Swap the JSON file in `backend/server.js` for MongoDB by replacing `readNotes`/`writeNotes` with Mongoose calls — the route logic and frontend won't need to change.
