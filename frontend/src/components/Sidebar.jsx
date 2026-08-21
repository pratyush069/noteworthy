import React from "react";

const TAG_COLORS = ["#C9973A", "#6E9B7A", "#B15E4F", "#7A8CAE", "#9B7EB0"];

function tagColor(tag) {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function Sidebar({
  notes,
  loading,
  error,
  query,
  onQueryChange,
  selectedId,
  onSelect,
  onCreate,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="wordmark">
          <span className="wordmark-glyph">§</span>
          <span>Noteworthy</span>
        </div>
        <button className="new-btn" onClick={onCreate}>
          + New
        </button>
      </div>

      <input
        className="search-input"
        type="text"
        placeholder="Search notes…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      {error && <div className="error-banner">{error}</div>}

      <div className="note-spine">
        {loading ? (
          <div className="spine-empty">Loading…</div>
        ) : notes.length === 0 ? (
          <div className="spine-empty">
            No notes yet.
            <br />
            Start with “+ New”.
          </div>
        ) : (
          notes.map((note) => (
            <button
              key={note.id}
              className={`note-tab ${selectedId === note.id ? "active" : ""}`}
              onClick={() => onSelect(note.id)}
            >
              <div className="note-tab-title">{note.title || "Untitled note"}</div>
              <div className="note-tab-meta">
                <span className="note-tab-date">{formatDate(note.updatedAt)}</span>
                {note.tags.slice(0, 3).map((t) => (
                  <span key={t} className="tag-dot" style={{ background: tagColor(t) }} title={t} />
                ))}
              </div>
            </button>
          ))
        )}
      </div>
    </aside>
  );
}
