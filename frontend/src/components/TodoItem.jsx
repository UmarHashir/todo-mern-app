import { useEffect, useRef, useState } from "react";

function TodoItem({ todo, toggleComplete, deleteTodo, saveTodo, busy }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setDraft(todo.text);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(todo.text);
    setIsEditing(false);
  };

  const handleSave = async () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (trimmed === todo.text) {
      setIsEditing(false);
      return;
    }

    const saved = await saveTodo(todo._id, trimmed);
    if (saved) {
      setIsEditing(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSave();
    } else if (event.key === "Escape") {
      cancelEditing();
    }
  };

  return (
    <li className={`todo-item${todo.completed ? " is-completed" : ""}`}>
      <label className="todo-main">
        <input
          type="checkbox"
          className="todo-checkbox"
          checked={todo.completed}
          disabled={busy || isEditing}
          onChange={() => toggleComplete(todo)}
          aria-label={`Mark "${todo.text}" as ${
            todo.completed ? "active" : "completed"
          }`}
        />

        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            className="edit-input"
            value={draft}
            maxLength={200}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Edit todo text"
          />
        ) : (
          <span className="todo-text">{todo.text}</span>
        )}
      </label>

      <div className="btn-group">
        {isEditing ? (
          <>
            <button
              type="button"
              className="save-btn"
              onClick={handleSave}
              disabled={busy || !draft.trim()}
            >
              Save
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={cancelEditing}
              disabled={busy}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="edit-btn"
              onClick={startEditing}
              disabled={busy}
            >
              Edit
            </button>
            <button
              type="button"
              className="delete-btn"
              onClick={() => deleteTodo(todo._id)}
              disabled={busy}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default TodoItem;
