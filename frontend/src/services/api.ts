import { Todo, CreateTodoDto, UpdateTodoDto, User } from '../types';

// In Kubernetes, these would be service DNS names via the API Gateway
const API_GATEWAY = process.env.REACT_APP_API_GATEWAY_URL || 'http://localhost:8080';

const getAuthHeader = (): Record<string, string> => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
};

/* ─── Auth Service ──────────────────────────────────────── */
export const authService = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    // Demo mode: accept any credentials
    await new Promise(r => setTimeout(r, 800));
    const user: User = {
      id: 'user-001',
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      email,
      role: 'user',
    };
    const token = btoa(JSON.stringify({ userId: user.id, exp: Date.now() + 86400000 }));
    return { token, user };
  },

  async logout(): Promise<void> {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  },

  getStoredUser(): User | null {
    try {
      const raw = localStorage.getItem('auth_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
};

/* ─── Todo Service ──────────────────────────────────────── */
// In production: calls go through API Gateway → todo-service
export const todoService = {
  _key(userId: string) { return `todos_${userId}`; },

  _load(userId: string): Todo[] {
    try { return JSON.parse(localStorage.getItem(this._key(userId)) || '[]'); }
    catch { return []; }
  },

  _save(userId: string, todos: Todo[]) {
    localStorage.setItem(this._key(userId), JSON.stringify(todos));
  },

  async getAll(userId: string): Promise<Todo[]> {
    await new Promise(r => setTimeout(r, 300));
    const todos = this._load(userId);
    if (todos.length === 0) {
      // Seed with sample todos
      const samples: Todo[] = [
        { id: crypto.randomUUID(), title: 'Set up Kubernetes cluster on GKE', completed: true, priority: 'high', tag: 'infra', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId },
        { id: crypto.randomUUID(), title: 'Configure Ingress controller with TLS', completed: false, priority: 'high', tag: 'infra', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId },
        { id: crypto.randomUUID(), title: 'Deploy todo-service microservice', completed: false, priority: 'medium', tag: 'backend', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId },
        { id: crypto.randomUUID(), title: 'Set up horizontal pod autoscaling', completed: false, priority: 'medium', tag: 'infra', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId },
        { id: crypto.randomUUID(), title: 'Write unit tests for auth service', completed: false, priority: 'low', tag: 'testing', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId },
      ];
      this._save(userId, samples);
      return samples;
    }
    return todos;
  },

  async create(userId: string, dto: CreateTodoDto): Promise<Todo> {
    await new Promise(r => setTimeout(r, 200));
    const todo: Todo = {
      id: crypto.randomUUID(),
      ...dto,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId,
    };
    const todos = this._load(userId);
    this._save(userId, [todo, ...todos]);
    return todo;
  },

  async update(userId: string, id: string, dto: UpdateTodoDto): Promise<Todo> {
    await new Promise(r => setTimeout(r, 150));
    const todos = this._load(userId);
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Todo not found');
    todos[idx] = { ...todos[idx], ...dto, updatedAt: new Date().toISOString() };
    this._save(userId, todos);
    return todos[idx];
  },

  async delete(userId: string, id: string): Promise<void> {
    await new Promise(r => setTimeout(r, 150));
    const todos = this._load(userId);
    this._save(userId, todos.filter(t => t.id !== id));
  },
};
