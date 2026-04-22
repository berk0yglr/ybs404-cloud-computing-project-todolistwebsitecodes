// src/components/Header.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useTodoStore } from '../store/todoStore';

export const Header: React.FC = () => {
  const { filter, setFilter, toggleSidebar } = useTodoStore();
  const [filterOpen, setFilterOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Open AddTodoModal via custom event
  const openAddModal = () => {
    window.dispatchEvent(new CustomEvent('open-add-todo'));
  };

  return (
    <header className="header">
      <button className="header-toggle" onClick={toggleSidebar} title="Toggle sidebar">
        ☰
      </button>

      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          placeholder="Search tasks..."
          value={filter.search}
          onChange={e => setFilter({ search: e.target.value })}
        />
      </div>

      <div className="header-actions">
        <div style={{ position: 'relative' }} ref={filterRef}>
          <button className="filter-btn" onClick={() => setFilterOpen(v => !v)}>
            <span>⚙️</span>
            <span>Filter & Sort</span>
          </button>
          {filterOpen && (
            <div className="filter-dropdown">
              <div className="dropdown-label">Priority</div>
              <div className="dropdown-options">
                {(['all', 'critical', 'high', 'medium', 'low'] as const).map(p => (
                  <button
                    key={p}
                    className={`dropdown-opt ${filter.priority === p ? 'active' : ''}`}
                    onClick={() => setFilter({ priority: p })}
                  >
                    {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>

              <div className="dropdown-label">Sort By</div>
              <div className="dropdown-options">
                {([
                  { val: 'createdAt', label: 'Created' },
                  { val: 'dueDate', label: 'Due Date' },
                  { val: 'priority', label: 'Priority' },
                  { val: 'title', label: 'Title' },
                ] as const).map(s => (
                  <button
                    key={s.val}
                    className={`dropdown-opt ${filter.sortBy === s.val ? 'active' : ''}`}
                    onClick={() => setFilter({ sortBy: s.val })}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="dropdown-label">Order</div>
              <div className="dropdown-options">
                <button
                  className={`dropdown-opt ${filter.sortOrder === 'desc' ? 'active' : ''}`}
                  onClick={() => setFilter({ sortOrder: 'desc' })}
                >
                  ↓ Desc
                </button>
                <button
                  className={`dropdown-opt ${filter.sortOrder === 'asc' ? 'active' : ''}`}
                  onClick={() => setFilter({ sortOrder: 'asc' })}
                >
                  ↑ Asc
                </button>
              </div>
            </div>
          )}
        </div>

        <button className="add-btn" onClick={openAddModal}>
          <span>＋</span>
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
