import { Router, Response } from "express";
import Todo, { ITodo } from "../models/Todo";
import { requireUser, AuthRequest } from "../middleware/auth";

const router = Router();

/**
 * GET /api/todos
 * Get all todos for the logged-in user
 */
router.get("/", requireUser, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const todos: ITodo[] = await Todo.find({ userId }).sort({ createdAt: -1 });
    res.json(todos);
  } catch {
    res.status(500).json({ error: "Failed to fetch todos" });
  }
});

/**
 * GET /api/todos/:id
 * Get a single todo by id (only if it belongs to the user)
 */
router.get("/:id", requireUser, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const todo = await Todo.findOne({ _id: req.params.id, userId });

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(todo);
  } catch {
    res.status(400).json({ error: "Invalid ID" });
  }
});

/**
 * POST /api/todos
 * Create a new todo for the logged-in user
 */
router.post("/", requireUser, async (req: AuthRequest, res: Response) => {
  try {
    const { title, completed } = req.body as {
      title?: string;
      completed?: boolean;
    };

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const userId = req.user!.userId;

    const todo = await Todo.create({
      title,
      completed,
      userId, // 🔹 link todo to this user
    });

    res.status(201).json(todo);
  } catch {
    res.status(500).json({ error: "Failed to create todo" });
  }
});

/**
 * PUT /api/todos/:id
 * Full update (only user's own todo)
 */
router.put("/:id", requireUser, async (req: AuthRequest, res: Response) => {
  try {
    const { title, completed } = req.body as {
      title?: string;
      completed?: boolean;
    };

    const userId = req.user!.userId;

    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, userId },      // 🔹 enforce ownership
      { title, completed },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(todo);
  } catch {
    res.status(400).json({ error: "Failed to update todo" });
  }
});

/**
 * PATCH /api/todos/:id
 * Partial update (only user's own todo)
 */
router.patch("/:id", requireUser, async (req: AuthRequest, res: Response) => {
  try {
    const updates = req.body as Partial<ITodo>;
    const userId = req.user!.userId;

    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, userId },      // 🔹 enforce ownership
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(todo);
  } catch {
    res.status(400).json({ error: "Failed to update todo" });
  }
});

/**
 * DELETE /api/todos/:id
 * Delete only user's own todo
 */
router.delete("/:id", requireUser, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      userId,                             // 🔹 enforce ownership
    });

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json({ message: "Todo deleted" });
  } catch {
    res.status(400).json({ error: "Failed to delete todo" });
  }
});

export default router;
