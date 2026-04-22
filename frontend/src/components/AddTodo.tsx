import React, { useState } from 'react';
import { Priority } from '../types';
import { useTodos } from '../hooks/useTodos';

const TAGS = ['work', 'personal', 'infra', 'backend', 'frontend', 'testing'];

const AddTodo: React.FC = () => {
  const { createTodo } = useTodos();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tag, setTag] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    try {
      await createTodo({ title: title.trim(), priority, tag: tag || undefined });
      setTitle('');
      setTag('');
      setPriority('medium');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  return (
    <div className="add-todo-card">
      <div className="add-todo-row">
        <textarea
          className="add-todo-input"
          placeholder="Add a new task... (Enter to save)"
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button className="btn-add" onClick={handleSubmit} disabled={loading || !title.trim()}>
          {loading ? '...' : '+ Add'}
        </button>
      </div>

      <div className="add-todo-meta">
        <select
          className="priority-btn"
          value={priority}
          onChange={e => setPriority(e.target.value as Priority)}
        >
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>

        {TAGS.map(t => (
          <button
            key={t}
            className={`tag-btn ${tag === t ? 'active' : ''}`}
            onClick={() => setTag(tag === t ? '' : t)}
          >
            #{t}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AddTodo;
