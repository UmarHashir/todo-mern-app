function TodoForm({
  text,
  setText,
  addTodo,
}) {
  return (
    <div className="form">
      <input
        type="text"
        placeholder="Enter todo"
        value={text}
        onChange={(e) =>
          setText(e.target.value)
        }
        className="todo-input"
      />

      <button
        onClick={addTodo}
        className="add-btn"
      >
        Add
      </button>
    </div>
  );
}

export default TodoForm;