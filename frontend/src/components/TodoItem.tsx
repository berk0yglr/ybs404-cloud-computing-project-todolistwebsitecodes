import React, { useState } from 'react';
import { Todo } from '../types';
import { useTodos } from '../hooks/useTodos';

interface Props { todo: Todo; }

const TodoItem: React.FC<Props> = ({ todo }) => {
  const { toggleTodo, deleteTodo, updateTodo } = useTodos();
  const [removing, setRemoving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);

  const handleDelete = async () => {
    setRemoving(true);
    setTimeout(() => deleteTodo(todo.id), 200);
  };

  const handleEdit = async () => {
    if (!editing) { setEditing(true); return; }
    if (editTitle.trim() && editTitle !== todo.title) {
      await updateTodo(todo.id, { title: editTitle.trim() });
    }
    setEditing(false);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={`todo-item priority-${todo.priority} ${todo.completed ? 'completed' : ''} ${removing ? 'removing' : ''}`}>
      <button
        className={`todo-checkbox ${todo.completed ? 'checked' : ''}`}
        onClick={() => toggleTodo(todo.id)}
        aria-label="Toggle complete"
      >
        {todo.completed && <span className="checkmark">✓</span>}
      </button>

      <div className="todo-body">
        {editing ? (
          <input
            className="form-input"
            style={{ padding: '6px 10px', fontSize: '0.9rem', marginBottom: '6px' }}
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleEdit(); if (e.key === 'Escape') setEditing(false); }}
            autoFocus
          />
        ) : (
          <div className="todo-title">{todo.title}</div>
        )}

        <div className="todo-meta">
          <span className={`priority-chip ${todo.priority}`}>{todo.priority}</span>
          {todo.tag && <span className="todo-tag">#{todo.tag}</span>}
          <span className="todo-date">{formatDate(todo.createdAt)}</span>
        </div>
      </div>

      <div className="todo-actions">
        <button className="action-btn" onClick={handleEdit} aria-label="Edit">
          {editing ? '✓' : '✎'}
        </button>
        <button className="action-btn delete" onClick={handleDelete} aria-label="Delete">
          ✕
        </button>
      </div>
    </div>
  );
};

export default TodoItem;
