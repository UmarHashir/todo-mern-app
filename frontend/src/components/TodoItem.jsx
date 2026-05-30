function TodoItem({
  todo,
  toggleComplete,
  deleteTodo,
}) {
  return (
    <div className="todo-item">
      <h3
        className="todo-text"
        style={{
          textDecoration: todo.completed
            ? "line-through"
            : "none",

          color: todo.completed
            ? "green"
            : "black",
        }}
      >
        {todo.text}
      </h3>

      <div className="btn-group">
        <button
          onClick={() =>
            toggleComplete(todo._id)
          }
          className="complete-btn"
        >
          {todo.completed
            ? "Undo"
            : "Complete"}
        </button>

        <button
          onClick={() =>
            deleteTodo(todo._id)
          }
          className="delete-btn"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TodoItem;