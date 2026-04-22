// src/components/Board.tsx
import React, { useState } from 'react';
import { useTodoStore } from '../store/todoStore';
import { TodoCard } from './TodoCard';
import { Status, Todo } from '../types';

interface ColumnConfig {
  id: Status;
  title: string;
  dot: string;
  empty: string;
  emptyIcon: string;
}

const COLUMNS: ColumnConfig[] = [
  { id: 'todo', title: 'To Do', dot: 'var(--status-todo)', empty: 'No tasks yet. Add one!', emptyIcon: '📋' },
  { id: 'in-progress', title: 'In Progress', dot: 'var(--status-inprogress)', empty: "Nothing in progress — pick a task!", emptyIcon: '⚡' },
  { id: 'done', title: 'Done', dot: 'var(--status-done)', empty: 'Complete tasks appear here.', emptyIcon: '✅' },
];

export const Board: React.FC = () => {
  const { getFilteredTodos, moveTodo, reorderTodos } = useTodoStore();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<Status | null>(null);

  const allTodos = getFilteredTodos();

  const getColTodos = (status: Status): Todo[] =>
    allTodos.filter(t => t.status === status).sort((a, b) => a.order - b.order);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, colId: Status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverCol(colId);
  };

  const handleDrop = (e: React.DragEvent, colId: Status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (id) moveTodo(id, colId);
    setDraggedId(null);
    setOverCol(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setOverCol(null);
  };

  const openAddModal = () => window.dispatchEvent(new CustomEvent('open-add-todo'));

  return (
    <main className="board">
      {COLUMNS.map(col => {
        const colTodos = getColTodos(col.id);
        return (
          <div
            key={col.id}
            className={`column${overCol === col.id ? ' drag-over' : ''}`}
            onDragOver={e => handleDragOver(e, col.id)}
            onDrop={e => handleDrop(e, col.id)}
            onDragLeave={() => setOverCol(null)}
          >
            <div className="col-header">
              <div className="col-dot" style={{ background: col.dot }} />
              <div className="col-title">{col.title}</div>
              <div className="col-count">{colTodos.length}</div>
              <button className="col-add" onClick={openAddModal} title="Add task">＋</button>
            </div>

            <div className="col-body">
              {colTodos.length === 0 ? (
                <div className="col-empty">
                  <div className="col-empty-icon">{col.emptyIcon}</div>
                  <div>{col.empty}</div>
                </div>
              ) : (
                colTodos.map((todo, index) => (
                  <div
                    key={todo.id}
                    draggable
                    onDragStart={e => handleDragStart(e, todo.id)}
                    onDragEnd={handleDragEnd}
                    style={{
                      opacity: draggedId === todo.id ? 0.4 : 1,
                      transition: 'opacity 0.15s',
                    }}
                  >
                    <TodoCard
                      todo={todo}
                      index={index}
                      dragging={draggedId === todo.id}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </main>
  );
};
