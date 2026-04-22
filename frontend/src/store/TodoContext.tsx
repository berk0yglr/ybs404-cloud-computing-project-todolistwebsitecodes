import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Todo, CreateTodoDto, UpdateTodoDto } from '../types';
import { todoService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

interface TodoContextValue {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  createTodo: (dto: CreateTodoDto) => Promise<void>;
  updateTodo: (id: string, dto: UpdateTodoDto) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  refresh: () => void;
}

export const TodoContext = createContext<TodoContextValue>({} as TodoContextValue);

export const TodoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await todoService.getAll(user.id);
      setTodos(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const createTodo = useCallback(async (dto: CreateTodoDto) => {
    if (!user) return;
    const todo = await todoService.create(user.id, dto);
    setTodos(prev => [todo, ...prev]);
  }, [user]);

  const updateTodo = useCallback(async (id: string, dto: UpdateTodoDto) => {
    if (!user) return;
    const updated = await todoService.update(user.id, id, dto);
    setTodos(prev => prev.map(t => t.id === id ? updated : t));
  }, [user]);

  const deleteTodo = useCallback(async (id: string) => {
    if (!user) return;
    await todoService.delete(user.id, id);
    setTodos(prev => prev.filter(t => t.id !== id));
  }, [user]);

  const toggleTodo = useCallback(async (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    await updateTodo(id, { completed: !todo.completed });
  }, [todos, updateTodo]);

  return (
    <TodoContext.Provider value={{ todos, loading, error, createTodo, updateTodo, deleteTodo, toggleTodo, refresh: fetchTodos }}>
      {children}
    </TodoContext.Provider>
  );
};
