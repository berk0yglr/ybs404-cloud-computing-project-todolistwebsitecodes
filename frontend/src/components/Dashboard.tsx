import React, { useState, useMemo } from 'react';
import { useTodos } from '../hooks/useTodos';
import { useAuth } from '../hooks/useAuth';
import { FilterType } from '../types';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'high', label: '🔴 High' },
  { key: 'medium', label: '🟡 Medium' },
  { key: 'low', label: '🟢 Low' },
];

const NAV_ITEMS = [
  { icon: '◈', label: 'Dashboard', id: 'dashboard' },
  { icon: '✦', label: 'My Tasks', id: 'tasks' },
  { icon: '◉', label: 'Team', id: 'team' },
  { icon: '⬡', label: 'Analytics', id: 'analytics' },
  { icon: '◎', label: 'Settings', id: 'settings' },
];

const Dashboard: React.FC = () => {
  const { todos, loading } = useTodos();
  const { user, logout } = useAuth();
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [activeNav, setActiveNav] = useState('tasks');

  const stats = useMemo(() => ({
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
    high: todos.filter(t => t.priority === 'high' && !t.completed).length,
  }), [todos]);

  const progress = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const filtered = useMemo(() => {
    let list = todos;
    if (search) list = list.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
    switch (filter) {
      case 'active': return list.filter(t => !t.completed);
      case 'completed': return list.filter(t => t.completed);
      case 'high': return list.filter(t => t.priority === 'high');
      case 'medium': return list.filter(t => t.priority === 'medium');
      case 'low': return list.filter(t => t.priority === 'low');
      default: return list;
    }
  }, [todos, filter, search]);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">✦ Taskflow</div>

        <div className="sidebar-section-label">Navigation</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => setActiveNav(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.id === 'tasks' && stats.active > 0 && (
                <span className="nav-badge">{stats.active}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-section-label">Workspaces</div>
        <nav className="sidebar-nav">
          {['Personal', 'Engineering', 'DevOps', 'Design'].map(ws => (
            <button key={ws} className="nav-item" onClick={() => {}}>
              <span className="nav-icon">○</span>
              {ws}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Free Plan</div>
            </div>
            <button className="logout-btn" onClick={logout} title="Logout">⏻</button>
          </div>
        </div>
      </aside>

      {/* Header */}
      <header className="header">
        <div className="header-title">My Tasks</div>
        <div className="header-search">
          <span className="search-icon">⌕</span>
          <input
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </header>

      {/* Main */}
      <main className="main-content">
        {/* Stats */}
        <div className="stats-row">
          {[
            { label: 'Total Tasks', value: stats.total, icon: '◈', color: 'purple' },
            { label: 'Active', value: stats.active, icon: '◉', color: 'pink' },
            { label: 'Completed', value: stats.completed, icon: '✦', color: 'emerald' },
            { label: 'Urgent', value: stats.high, icon: '⚡', color: 'amber' },
          ].map(s => (
            <div key={s.label} className={`stat-card ${s.color}`}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-label">Overall Progress</span>
            <span className="progress-value">{progress}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Add Todo */}
        <AddTodo />

        {/* Filter Tabs */}
        <div className="filter-tabs">
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={`filter-tab ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Todo List */}
        <div>
          <div className="section-header">
            <span className="section-title">Tasks</span>
            <span className="section-count">{filtered.length}</span>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">◌</div>
              <div className="empty-title">Loading tasks...</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✦</div>
              <div className="empty-title">
                {search ? 'No tasks found' : filter === 'completed' ? 'No completed tasks yet' : 'All clear!'}
              </div>
              <div className="empty-desc">
                {search
                  ? `No tasks match "${search}"`
                  : filter === 'all'
                  ? 'Add your first task above to get started.'
                  : 'Switch filter to see other tasks.'}
              </div>
            </div>
          ) : (
            <div className="todo-list">
              {filtered.map(todo => <TodoItem key={todo.id} todo={todo} />)}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
