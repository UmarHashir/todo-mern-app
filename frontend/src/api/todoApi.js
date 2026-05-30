import axios from "axios";

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL,
});

export const getTodos = () =>
  API.get("/todos");

export const addTodo = (text) =>
  API.post("/todos", { text });

export const deleteTodo = (id) =>
  API.delete(`/todos/${id}`);

export const toggleTodo = (id) =>
  API.put(`/todos/${id}`);