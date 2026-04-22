// src/components/AddTodoModal.tsx
import React, { useState, useEffect } from 'react';
import { useTodoStore } from '../store/todoStore';
import { Priority, Tag } from '../types';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

const PRESET_TAGS = [
  { id: 'tag-1', name: 'Frontend', color: '#6366f1' },
  { id: 'tag-2', name: 'Backend', color: '#22d3a5' },
  { id: 'tag-3', name: 'Design', color: '#f59e0b' },
  { id: 'tag-4', name: 'DevOps', color: '#f97316' },
  { id: 'tag-5', name: 'Bug', color: '#ef4444' },
  { id: 'tag-6', name: 'Feature', color: '#818cf8' },
];

export const AddTodoModal: React.FC = () => {
  const { addTodo } = useTodoStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-add-todo', handler);
    return () => window.removeEventListener('open-add-todo', handler);
  }, []);

  const reset = () => {
    setTitle(''); setDescription(''); setPriority('medium');
    setDueDate(''); setSelectedTags([]);
  };

  const handleClose = () => { setOpen(false); reset(); };

  const handleSubmit = () => {
    if (!title.trim()) { toast.error('Task title is required'); return; }
    addTodo(title.trim(), description.trim() || undefined, priority, dueDate || undefined, selectedTags);
    toast.success('Task added! 🚀');
    handleClose();
  };

  const toggleTag = (tag: Tag) => {
    setSelectedTags(prev =>
      prev.some(t => t.id === tag.id)
        ? prev.filter(t => t.id !== tag.id)
        : [...prev, tag]
    );
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && handleClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">New Task</h2>
          <button className="modal-close" onClick={handleClose}>✕</button>
        </div>

        <div className="form-field">
          <label className="form-label">Title *</label>
          <input
            className="form-input"
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            autoFocus
          />
        </div>

        <div className="form-field">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            placeholder="Add more details..."
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={priority}
              onChange={e => setPriority(e.target.value as Priority)}
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🟠 High</option>
              <option value="critical">🔴 Critical</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Due Date</label>
            <input
              className="form-input"
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Tags</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {PRESET_TAGS.map(tag => (
              <button
                key={tag.id}
                className={`dropdown-opt${selectedTags.some(t => t.id === tag.id) ? ' active' : ''}`}
                onClick={() => toggleTag(tag)}
                style={{ borderLeft: `3px solid ${tag.color}` }}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={handleClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit}>Create Task →</button>
        </div>
      </div>
    </div>
  );
};
