// src/types/index.ts

export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'todo' | 'in-progress' | 'done';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  completedAt?: string;
  order: number;
}

export interface Column {
  id: Status;
  title: string;
  icon: string;
  color: string;
  todoIds: string[];
}

export interface BoardState {
  todos: Record<string, Todo>;
  columns: Record<Status, Column>;
  columnOrder: Status[];
}

export interface StatsData {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
  completionRate: number;
}

export interface FilterState {
  search: string;
  priority: Priority | 'all';
  tag: string | 'all';
  sortBy: 'createdAt' | 'dueDate' | 'priority' | 'title';
  sortOrder: 'asc' | 'desc';
}
