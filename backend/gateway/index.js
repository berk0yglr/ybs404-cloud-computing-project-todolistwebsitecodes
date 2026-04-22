const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();

// Service URLs — use Kubernetes Service DNS names in-cluster
const TODO_SERVICE_URL = process.env.TODO_SERVICE_URL || 'http://localhost:3001';
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3002';

app.use(cors({ origin: process.env.ALLOWED_ORIGINS || '*' }));
app.use(express.json());

// Health / readiness
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'api-gateway' }));
app.get('/ready', (req, res) => res.json({ status: 'ready' }));

// ─── Auth middleware for protected routes ───────────────────────────────
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header required' });
  }
  try {
    const fetch = (await import('node-fetch')).default;
    const resp = await fetch(`${AUTH_SERVICE_URL}/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: authHeader.slice(7) }),
    });
    if (!resp.ok) return res.status(401).json({ message: 'Invalid token' });
    const { userId } = await resp.json();
    req.headers['x-user-id'] = userId;
    next();
  } catch (err) {
    res.status(502).json({ message: 'Auth service unavailable' });
  }
};

// ─── Routes ─────────────────────────────────────────────────────────────

// Auth (public)
app.use('/api/auth', createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '/auth' },
}));

// Todos (protected)
app.use('/api/todos', authenticate, createProxyMiddleware({
  target: TODO_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: { '^/api/todos': '/todos' },
}));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`api-gateway running on :${PORT}`));
