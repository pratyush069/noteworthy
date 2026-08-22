import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Editor from "./components/Editor.jsx";

const BASE = import.meta.env.VITE_API_BASE_URL || "";
const API = `${BASE}/api/notes`;

export default function App() {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotes = useCallback(async (q = "") => {
    try {
      setLoading(true);
      const url = q ? `${API}?q=${encodeURIComponent(q)}` : API;
      const res = await fetch(url);
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      setNotes(data);
      setError(null);
    } catch (err) {
      setError("Backend isn't responding. Make sure the API server is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  useEffect(() => {
    const t = setTimeout(() => fetchNotes(query), 250);
    return () => clearTimeout(t);
  }, [query, fetchNotes]);

  async function createNote() {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Untitled note", content: "", tags: [] }),
    });
    const note = await res.json();
    setNotes((prev) => [note, ...prev]);
    setSelectedId(note.id);
  }

  async function saveNote(id, fields) {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    const updated = await res.json();
    setNotes((prev) =>
      [...prev.filter((n) => n.id !== id), updated].sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      )
    );
    return updated;
  }

  async function deleteNote(id) {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  const selectedNote = notes.find((n) => n.id === selectedId) || null;

  return (
    <div className="app">
      <Sidebar
        notes={notes}
        loading={loading}
        error={error}
        query={query}
        onQueryChange={setQuery}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onCreate={createNote}
      />
      <Editor key={selectedId} note={selectedNote} onSave={saveNote} onDelete={deleteNote} />
    </div>
  );
}
