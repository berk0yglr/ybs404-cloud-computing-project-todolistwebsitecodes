const express = require('express');
const app = express();
app.use(express.json());

// Simulate JWT (use real JWT library in production)
const sign = (payload) => Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 86400000 })).toString('base64');
const verify = (token) => {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());
    if (payload.exp < Date.now()) throw new Error('Expired');
    return payload;
  } catch { return null; }
};

// In-memory users (use PostgreSQL in production)
const users = new Map([
  ['demo@taskflow.io', { id: 'user-001', name: 'Demo User', email: 'demo@taskflow.io', passwordHash: 'demo123', role: 'user' }],
]);

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'auth-service' }));
app.get('/ready', (req, res) => res.json({ status: 'ready' }));

// POST /auth/login
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  let user = users.get(email?.toLowerCase());

  // Auto-create user if not exists (demo mode)
  if (!user) {
    user = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      email: email.toLowerCase(),
      role: 'user',
    };
    users.set(user.email, user);
  }

  const token = sign({ userId: user.id, email: user.email, role: user.role });
  const { passwordHash, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

// POST /auth/verify
app.post('/auth/verify', (req, res) => {
  const { token } = req.body;
  const payload = verify(token);
  if (!payload) return res.status(401).json({ message: 'Invalid or expired token' });
  res.json({ valid: true, userId: payload.userId, email: payload.email });
});

// GET /auth/me
app.get('/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ message: 'No token' });
  const payload = verify(authHeader.slice(7));
  if (!payload) return res.status(401).json({ message: 'Invalid token' });
  const user = users.get(payload.email);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { passwordHash, ...safeUser } = user;
  res.json(safeUser);
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`auth-service running on :${PORT}`));
