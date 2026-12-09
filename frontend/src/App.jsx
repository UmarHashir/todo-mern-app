import { useCallback, useEffect, useMemo, useState } from "react";

import TodoForm from "./components/TodoForm";
import TodoItem from "./components/TodoItem";

import {
  getTodos,
  addTodo as addTodoApi,
  updateTodo as updateTodoApi,
  deleteTodo as deleteTodoApi,
  resetDemoTodos as resetDemoTodosApi,
} from "./api/todoApi";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
];

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || fallback;

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadTodos = useCallback(async () => {
    const response = await getTodos();
    return response.data;
  }, []);

  // Initial load (loading starts true, so no synchronous setState here).
  useEffect(() => {
    let cancelled = false;

    loadTodos()
      .then((data) => {
        if (!cancelled) {
          setTodos(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getErrorMessage(err, "Failed to fetch todos"));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadTodos]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError("");

      setTodos(await loadTodos());
    } catch (err) {
      setError(getErrorMessage(err, "Failed to fetch todos"));
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    try {
      setBusy(true);
      setError("");

      const response = await addTodoApi(trimmed);
      setTodos((current) => [...current, response.data]);
      setText("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add todo"));
    } finally {
      setBusy(false);
    }
  };

  // Returns true on success so the item can leave edit mode.
  const saveTodo = async (id, newText) => {
    try {
      setBusy(true);
      setError("");

      const response = await updateTodoApi(id, { text: newText });
      setTodos((current) =>
        current.map((todo) =>
          todo._id === id ? response.data : todo
        )
      );
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update todo"));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleComplete = async (todo) => {
    try {
      setBusy(true);
      setError("");

      const response = await updateTodoApi(todo._id, {
        completed: !todo.completed,
      });
      setTodos((current) =>
        current.map((item) =>
          item._id === todo._id ? response.data : item
        )
      );
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update todo"));
    } finally {
      setBusy(false);
    }
  };

  const deleteTodo = async (id) => {
    try {
      setBusy(true);
      setError("");

      await deleteTodoApi(id);
      setTodos((current) =>
        current.filter((todo) => todo._id !== id)
      );
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete todo"));
    } finally {
      setBusy(false);
    }
  };

  const clearCompleted = async () => {
    const completed = todos.filter((todo) => todo.completed);
    if (completed.length === 0 || busy) return;

    try {
      setBusy(true);
      setError("");

      await Promise.all(
        completed.map((todo) => deleteTodoApi(todo._id))
      );
      setTodos((current) =>
        current.filter((todo) => !todo.completed)
      );
    } catch (err) {
      setError(getErrorMessage(err, "Failed to clear completed todos"));
      fetchTodos();
    } finally {
      setBusy(false);
    }
  };

  const resetDemo = async () => {
    if (busy) return;
    const confirmed = window.confirm(
      "Reset the public demo? This replaces all current tasks with the 3 starter tasks."
    );
    if (!confirmed) return;

    try {
      setBusy(true);
      setError("");

      const response = await resetDemoTodosApi();
      setTodos(response.data);
      setFilter("all");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to reset demo tasks"));
    } finally {
      setBusy(false);
    }
  };

  const counts = useMemo(
    () => ({
      total: todos.length,
      completed: todos.filter((todo) => todo.completed).length,
      pending: todos.filter((todo) => !todo.completed).length,
    }),
    [todos]
  );

  const visibleTodos = useMemo(() => {
    if (filter === "active") {
      return todos.filter((todo) => !todo.completed);
    }
    if (filter === "completed") {
      return todos.filter((todo) => todo.completed);
    }
    return todos;
  }, [todos, filter]);

  const emptyMessage =
    filter === "completed"
      ? "No completed tasks yet. Check a task off to see it here."
      : filter === "active"
        ? "No active tasks. Everything is done — nice work!"
        : "No tasks yet. Add your first todo above.";

  return (
    <div className="app">
      <main className="todo-container">
        <header className="app-header">
          <h1 className="title">Todo App</h1>
          <p className="subtitle">
            A MERN stack task manager — add, edit, complete, and
            filter your tasks.
          </p>
        </header>

        <p className="demo-notice" role="note">
          Public demo — tasks are shared between visitors. Please
          don&apos;t add private information. Use{" "}
          <strong>Reset demo</strong> to restore the starter tasks.
        </p>

        <TodoForm
          text={text}
          setText={setText}
          addTodo={addTodo}
          disabled={busy}
        />

        <div className="toolbar">
          <div
            className="filters"
            role="group"
            aria-label="Filter tasks"
          >
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`filter-btn${
                  filter === key ? " is-active" : ""
                }`}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="counts" aria-live="polite">
            {counts.total} total · {counts.pending} pending ·{" "}
            {counts.completed} completed
          </p>
        </div>

        {error && (
          <div className="error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="retry-btn"
              onClick={fetchTodos}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <p className="status">Loading tasks…</p>
        ) : visibleTodos.length === 0 ? (
          <p className="empty-state">{emptyMessage}</p>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <TodoItem
                key={todo._id}
                todo={todo}
                toggleComplete={toggleComplete}
                deleteTodo={deleteTodo}
                saveTodo={saveTodo}
                busy={busy}
              />
            ))}
          </ul>
        )}

        <footer className="app-footer">
          <button
            type="button"
            className="ghost-btn"
            onClick={clearCompleted}
            disabled={busy || counts.completed === 0}
          >
            Clear completed
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={resetDemo}
            disabled={busy}
          >
            Reset demo
          </button>
        </footer>
      </main>
    </div>
  );
}

export default App;
