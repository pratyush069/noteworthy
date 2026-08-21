// Noteworthy API — Express REST backend with JSON-file persistence.
// No database installation required, so `npm install && npm start` just works.

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5001;
const DB_FILE = path.join(__dirname, "data", "notes.json");

app.use(cors());
app.use(express.json());

// ---------- tiny file-based "database" ----------
function readNotes() {
  if (!fs.existsSync(DB_FILE)) return [];
  const raw = fs.readFileSync(DB_FILE, "utf-8").trim();
  return raw ? JSON.parse(raw) : [];
}

function writeNotes(notes) {
  fs.writeFileSync(DB_FILE, JSON.stringify(notes, null, 2));
}

function parseTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => t.trim()).filter(Boolean);
  if (typeof tags === "string") {
    return tags.split(",").map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

// ---------- routes ----------

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Noteworthy API is running" });
});

// List notes, optionally filtered by search query or tag
app.get("/api/notes", (req, res) => {
  let notes = readNotes();
  const { q, tag } = req.query;

  if (q) {
    const needle = q.toLowerCase();
    notes = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(needle) ||
        n.content.toLowerCase().includes(needle)
    );
  }

  if (tag) {
    notes = notes.filter((n) => n.tags.includes(tag));
  }

  notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json(notes);
});

// Get one note
app.get("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const note = notes.find((n) => n.id === req.params.id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

// Create a note
app.post("/api/notes", (req, res) => {
  const { title, content, tags } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  const notes = readNotes();
  const now = new Date().toISOString();
  const newNote = {
    id: Date.now().toString(),
    title: title.trim(),
    content: content || "",
    tags: parseTags(tags),
    createdAt: now,
    updatedAt: now,
  };

  notes.unshift(newNote);
  writeNotes(notes);
  res.status(201).json(newNote);
});

// Update a note
app.put("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const index = notes.findIndex((n) => n.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Note not found" });
  }

  const updates = { ...req.body };
  if (updates.tags !== undefined) updates.tags = parseTags(updates.tags);

  notes[index] = { ...notes[index], ...updates, updatedAt: new Date().toISOString() };
  writeNotes(notes);
  res.json(notes[index]);
});

// Delete a note
app.delete("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const filtered = notes.filter((n) => n.id !== req.params.id);

  if (filtered.length === notes.length) {
    return res.status(404).json({ error: "Note not found" });
  }

  writeNotes(filtered);
  res.json({ message: "Note deleted" });
});

app.listen(PORT, () => {
  console.log(`Noteworthy API running at http://localhost:${PORT}`);
});
