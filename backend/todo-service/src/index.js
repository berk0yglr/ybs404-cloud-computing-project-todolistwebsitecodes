const express = require('express');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(express.json());

// In-memory store (use PostgreSQL/MongoDB in production)
const todos = new Map();

// Health check for Kubernetes liveness/readiness probes
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'todo-service' }));
app.get('/ready', (req, res) => res.json({ status: 'ready' }));

// Middleware: extract userId from JWT header (validated by gateway)
const extractUser = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });
  req.userId = userId;
  next();
};

// GET /todos
app.get('/todos', extractUser, (req, res) => {
  const userTodos = Array.from(todos.values())
    .filter(t => t.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(userTodos);
});

// POST /todos
app.post('/todos', extractUser, (req, res) => {
  const { title, priority = 'medium', tag } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Title is required' });

  const todo = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    priority,
    tag,
    userId: req.userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  todos.set(todo.id, todo);
  res.status(201).json(todo);
});

// PATCH /todos/:id
app.patch('/todos/:id', extractUser, (req, res) => {
  const todo = todos.get(req.params.id);
  if (!todo || todo.userId !== req.userId)
    return res.status(404).json({ message: 'Not found' });

  const updated = { ...todo, ...req.body, id: todo.id, userId: todo.userId, updatedAt: new Date().toISOString() };
  todos.set(todo.id, updated);
  res.json(updated);
});

// DELETE /todos/:id
app.delete('/todos/:id', extractUser, (req, res) => {
  const todo = todos.get(req.params.id);
  if (!todo || todo.userId !== req.userId)
    return res.status(404).json({ message: 'Not found' });

  todos.delete(req.params.id);
  res.status(204).end();
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`todo-service running on :${PORT}`));
