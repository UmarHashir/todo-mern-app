const mongoose = require("mongoose");
const Todo = require("../models/Todo");

const MAX_TEXT_LENGTH = 200;

const DEMO_TODOS = [
  { text: "Learn React", completed: true },
  { text: "Learn Node.js", completed: false },
  { text: "Build MERN Project", completed: false },
];

// Returns an error message string, or null when the text is valid.
const validateText = (text) => {
  if (typeof text !== "string" || !text.trim()) {
    return "Todo text is required";
  }
  if (text.trim().length > MAX_TEXT_LENGTH) {
    return `Todo text must be ${MAX_TEXT_LENGTH} characters or fewer`;
  }
  return null;
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const seedDemoTodosIfEmpty = async () => {
  const count = await Todo.countDocuments();
  if (count === 0) {
    await Todo.insertMany(DEMO_TODOS);
  }
};

const getTodos = async (req, res, next) => {
  try {
    await seedDemoTodosIfEmpty();
    const todos = await Todo.find().sort({ createdAt: 1, _id: 1 });
    res.json(todos);
  } catch (error) {
    next(error);
  }
};

const addTodo = async (req, res, next) => {
  try {
    const textError = validateText(req.body?.text);
    if (textError) {
      return res.status(400).json({ message: textError });
    }

    const newTodo = await Todo.create({ text: req.body.text.trim() });
    res.status(201).json(newTodo);
  } catch (error) {
    next(error);
  }
};

// PATCH /todos/:id — update text and/or completed state.
const updateTodo = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const { text, completed } = req.body ?? {};
    const updates = {};

    if (text !== undefined) {
      const textError = validateText(text);
      if (textError) {
        return res.status(400).json({ message: textError });
      }
      updates.text = text.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return res
          .status(400)
          .json({ message: "completed must be a boolean" });
      }
      updates.completed = completed;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Provide text and/or completed to update",
      });
    }

    const todo = await Todo.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.json(todo);
  } catch (error) {
    next(error);
  }
};

// PUT /todos/:id — kept for backward compatibility: toggles completion.
const toggleTodo = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const todo = await Todo.findById(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    todo.completed = !todo.completed;
    await todo.save();

    res.json(todo);
  } catch (error) {
    next(error);
  }
};

const deleteTodo = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const deleted = await Todo.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.json({ message: "Todo deleted" });
  } catch (error) {
    next(error);
  }
};

// POST /todos/reset-demo — restore the starter demo tasks.
// This is a public demo, so resetting is intentionally open; see README.
const resetDemoTodos = async (req, res, next) => {
  try {
    await Todo.deleteMany({});
    const todos = await Todo.insertMany(DEMO_TODOS);
    res.json(todos);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTodos,
  addTodo,
  updateTodo,
  toggleTodo,
  deleteTodo,
  resetDemoTodos,
  DEMO_TODOS,
  validateText,
};
