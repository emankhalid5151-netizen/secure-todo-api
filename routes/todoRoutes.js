const express = require("express");
const router = express.Router();

const Todo = require("../models/Todo");
const authMiddleware = require("../middleware/middleware");
const { Types } = require("mongoose");

const isValidTodoId = (id) => Types.ObjectId.isValid(id);

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title } = req.body;

    const todo = new Todo({
      user: req.user.id,
      title,
    });

    await todo.save();

    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user.id });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (!isValidTodoId(req.params.id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    todo.title = req.body.title || todo.title;
    todo.completed = req.body.completed ?? todo.completed;

    await todo.save();

    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!isValidTodoId(req.params.id)) {
      return res.status(400).json({ message: "Invalid todo id" });
    }

    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    if (todo.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await todo.deleteOne();

    res.json({ message: "Todo deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
