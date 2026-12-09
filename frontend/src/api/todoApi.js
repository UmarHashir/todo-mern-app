import axios from "axios";

// VITE_API_URL should be the backend origin (no trailing "/todos").
// Falls back to the local backend during development.
const baseURL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API = axios.create({ baseURL });

export const getTodos = () => API.get("/todos");

export const addTodo = (text) => API.post("/todos", { text });

// PATCH updates text and/or completed state; returns the updated todo.
export const updateTodo = (id, updates) =>
  API.patch(`/todos/${id}`, updates);

export const deleteTodo = (id) => API.delete(`/todos/${id}`);

// Restores the starter demo tasks (public demo — see README).
export const resetDemoTodos = () => API.post("/todos/reset-demo");
