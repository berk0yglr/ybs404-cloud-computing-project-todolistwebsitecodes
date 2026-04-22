// src/components/Sidebar.tsx
import React from 'react';
import { useTodoStore } from '../store/todoStore';

export const Sidebar: React.FC = () => {
  const { todos, sidebarOpen, toggleDarkMode, darkMode, clearCompleted } = useTodoStore();

  const all = Object.values(todos);
  const todoCount = all.filter(t => t.status === 'todo').length;
  const inProgressCount = all.filter(t => t.status === 'in-progress').length;
  const doneCount = all.filter(t => t.status === 'done').length;
  const total = all.length;
  const completionRate = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <aside className={`sidebar ${sidebarOpen ? '' : 'closed'}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">⚡</div>
        <div>
          <div className="logo-text">TaskFlow</div>
          <div className="logo-badge">PRO</div>
        </div>
      </div>

      <div className="sidebar-stats">
        <div className="stat-chip todo">
          <div className="num">{todoCount}</div>
          <div className="label">TO DO</div>
        </div>
        <div className="stat-chip inprogress">
          <div className="num">{inProgressCount}</div>
          <div className="label">IN PROGRESS</div>
        </div>
        <div className="stat-chip done">
          <div className="num">{doneCount}</div>
          <div className="label">DONE</div>
        </div>
        <div className="stat-chip total">
          <div className="num">{total}</div>
          <div className="label">TOTAL</div>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav">
          <div className="nav-item active">
            <span className="icon">📋</span>
            <span>All Tasks</span>
          </div>
          <div className="nav-item">
            <span className="icon">🔥</span>
            <span>High Priority</span>
          </div>
          <div className="nav-item">
            <span className="icon">📅</span>
            <span>Due Today</span>
          </div>
          <div className="nav-item">
            <span className="icon">✅</span>
            <span>Completed</span>
          </div>
        </nav>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">Actions</div>
        <nav className="sidebar-nav">
          <div className="nav-item" onClick={clearCompleted} style={{ cursor: 'pointer' }}>
            <span className="icon">🗑️</span>
            <span>Clear Completed</span>
          </div>
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="progress-wrap">
          <div className="progress-label">
            <span>Completion</span>
            <span style={{ color: 'var(--accent-light)', fontWeight: 700 }}>{completionRate}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${completionRate}%` }} />
          </div>
        </div>
        <button className="theme-toggle" onClick={toggleDarkMode}>
          <span>{darkMode ? '☀️' : '🌙'}</span>
          <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </aside>
  );
};
