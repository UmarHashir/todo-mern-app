const express = require("express");

const router = express.Router();

const {
  getTodos,
  addTodo,
  updateTodo,
  toggleTodo,
  deleteTodo,
  resetDemoTodos,
} = require("../controllers/todoController");

router.get("/", getTodos);

router.post("/", addTodo);

router.post("/reset-demo", resetDemoTodos);

router.patch("/:id", updateTodo);

router.put("/:id", toggleTodo);

router.delete("/:id", deleteTodo);

module.exports = router;
