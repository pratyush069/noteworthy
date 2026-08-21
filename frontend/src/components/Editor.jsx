import React, { useEffect, useState } from "react";

function formatFull(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Editor({ note, onSave, onDelete }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [tagsInput, setTagsInput] = useState(note?.tags.join(", ") || "");
  const [status, setStatus] = useState("saved"); // saved | dirty | saving

  useEffect(() => {
    setTitle(note?.title || "");
    setContent(note?.content || "");
    setTagsInput(note?.tags.join(", ") || "");
    setStatus("saved");
  }, [note?.id]);

  useEffect(() => {
    if (!note) return;
    setStatus("dirty");
    const t = setTimeout(async () => {
      setStatus("saving");
      await onSave(note.id, { title: title || "Untitled note", content, tags: tagsInput });
      setStatus("saved");
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, tagsInput]);

  if (!note) {
    return (
      <main className="editor empty-editor">
        <div className="empty-editor-glyph">✎</div>
        <p>Select a note from the left, or start a new one.</p>
      </main>
    );
  }

  return (
    <main className="editor">
      <div className="editor-toolbar">
        <span className={`status-pill status-${status}`}>
          {status === "saved" ? "Saved" : status === "saving" ? "Saving…" : "Editing…"}
        </span>
        <span className="editor-dates">
          Created {formatFull(note.createdAt)} · Updated {formatFull(note.updatedAt)}
        </span>
        <button className="delete-note-btn" onClick={() => onDelete(note.id)}>
          Delete
        </button>
      </div>

      <input
        className="title-input"
        type="text"
        placeholder="Untitled note"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        className="tags-input"
        type="text"
        placeholder="tags, comma, separated"
        value={tagsInput}
        onChange={(e) => setTagsInput(e.target.value)}
      />

      <textarea
        className="content-input"
        placeholder="Start writing…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
    </main>
  );
}
