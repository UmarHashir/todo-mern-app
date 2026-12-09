function TodoForm({ text, setText, addTodo, disabled }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    addTodo();
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a new todo..."
        aria-label="New todo text"
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="todo-input"
      />

      <button
        type="submit"
        className="add-btn"
        disabled={disabled || !text.trim()}
      >
        Add
      </button>
    </form>
  );
}

export default TodoForm;
