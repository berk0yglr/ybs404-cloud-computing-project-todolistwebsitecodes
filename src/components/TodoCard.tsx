// src/components/TodoCard.tsx
import React from 'react';
import { format, isAfter, differenceInDays } from 'date-fns';
import { Todo, Status } from '../types';
import { useTodoStore } from '../store/todoStore';
import toast from 'react-hot-toast';

interface Props {
  todo: Todo;
  index: number;
  dragging?: boolean;
}

const PRIORITY_LABELS: Record<string, string> = {
  low: '🟢 Low',
  medium: '🟡 Medium',
  high: '🟠 High',
  critical: '🔴 Critical',
};

export const TodoCard: React.FC<Props> = ({ todo, dragging }) => {
  const { moveTodo, deleteTodo, updateTodo } = useTodoStore();

  const handleCheck = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus: Status = todo.status === 'done' ? 'todo' : 'done';
    moveTodo(todo.id, newStatus);
    if (newStatus === 'done') toast.success('Task completed! 🎉');
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteTodo(todo.id);
    toast.success('Task deleted');
  };

  const handleMoveNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const statusFlow: Record<Status, Status> = {
      'todo': 'in-progress',
      'in-progress': 'done',
      'done': 'todo',
    };
    moveTodo(todo.id, statusFlow[todo.status]);
  };

  const getDueDateInfo = () => {
    if (!todo.dueDate) return null;
    const due = new Date(todo.dueDate);
    const now = new Date();
    const days = differenceInDays(due, now);
    const overdue = isAfter(now, due) && todo.status !== 'done';
    const soon = days >= 0 && days <= 2 && todo.status !== 'done';
    return { label: format(due, 'MMM d'), overdue, soon };
  };

  const dueDateInfo = getDueDateInfo();

  return (
    <div
      className={`card${dragging ? ' dragging' : ''}`}
      data-priority={todo.priority}
    >
      <div className="card-header">
        <div
          className={`card-check${todo.status === 'done' ? ' checked' : ''}`}
          onClick={handleCheck}
          title={todo.status === 'done' ? 'Mark incomplete' : 'Mark complete'}
        >
          {todo.status === 'done' && '✓'}
        </div>
        <div className={`card-title${todo.status === 'done' ? ' done' : ''}`}>
          {todo.title}
        </div>
        <div className="card-actions">
          <button
            className="card-action"
            onClick={handleMoveNext}
            title="Move to next stage"
          >
            →
          </button>
          <button
            className="card-action danger"
            onClick={handleDelete}
            title="Delete task"
          >
            ✕
          </button>
        </div>
      </div>

      {todo.description && (
        <div className="card-desc">{todo.description}</div>
      )}

      <div className="card-meta">
        <span className={`priority-badge ${todo.priority}`}>
          {PRIORITY_LABELS[todo.priority]}
        </span>

        {todo.tags.slice(0, 2).map(tag => (
          <span key={tag.id} className="tag-chip" style={{ borderLeft: `3px solid ${tag.color}` }}>
            {tag.name}
          </span>
        ))}

        {dueDateInfo && (
          <span className={`due-date${dueDateInfo.overdue ? ' overdue' : dueDateInfo.soon ? ' soon' : ''}`}>
            📅 {dueDateInfo.label}
            {dueDateInfo.overdue && ' (overdue)'}
            {dueDateInfo.soon && ' (soon)'}
          </span>
        )}
      </div>
    </div>
  );
};
