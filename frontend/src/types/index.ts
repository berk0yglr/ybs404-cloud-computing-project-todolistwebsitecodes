export type Priority = 'high' | 'medium' | 'low';
export type FilterType = 'all' | 'active' | 'completed' | 'high' | 'medium' | 'low';

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  tag?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface CreateTodoDto {
  title: string;
  priority: Priority;
  tag?: string;
}

export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
  priority?: Priority;
  tag?: string;
}
