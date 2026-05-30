import { useEffect, useState } from "react";

import TodoForm from "./components/TodoForm";
import TodoItem from "./components/TodoItem";

import {
  getTodos,
  addTodo as addTodoApi,
  deleteTodo as deleteTodoApi,
  toggleTodo,
} from "./api/todoApi";

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);

      setError("");

      const response =
        await getTodos();

      setTodos(response.data);
    } catch (err) {
      setError(
        "Failed to fetch todos"
      );
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (!text.trim()) return;

    try {
      setLoading(true);

      setError("");

      await addTodoApi(text);

      setText("");

      fetchTodos();
    } catch (err) {
      setError(
        "Failed to add todo"
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async (id) => {
    try {
      setError("");

      await deleteTodoApi(id);

      fetchTodos();
    } catch (err) {
      setError(
        "Failed to delete todo"
      );
    }
  };

  const toggleComplete = async (
    id
  ) => {
    try {
      setError("");

      await toggleTodo(id);

      fetchTodos();
    } catch (err) {
      setError(
        "Failed to update todo"
      );
    }
  };

  return (
    <div className="app">
      <div className="todo-container">
        <h1 className="title">
          Todo App
        </h1>
        {loading && <p>Loading...</p>}
        {error && (
          <p className="error">
            {error}
          </p>
        )}
        <TodoForm
          text={text}
          setText={setText}
          addTodo={addTodo}
        />

        {todos.map((todo) => (
          <TodoItem
            key={todo._id}
            todo={todo}
            toggleComplete={
              toggleComplete
            }
            deleteTodo={deleteTodo}
          />
        ))}
      </div>
    </div>
  );
}

export default App;