// src/store/todoStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { Todo, Status, Priority, Tag, FilterState } from '../types';

interface TodoStore {
  todos: Record<string, Todo>;
  filter: FilterState;
  darkMode: boolean;
  sidebarOpen: boolean;

  // Actions
  addTodo: (title: string, description?: string, priority?: Priority, dueDate?: string, tags?: Tag[]) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  moveTodo: (id: string, status: Status) => void;
  reorderTodos: (status: Status, startIndex: number, endIndex: number) => void;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  setFilter: (filter: Partial<FilterState>) => void;
  clearCompleted: () => void;
  getFilteredTodos: () => Todo[];
  getStatsByStatus: (status: Status) => Todo[];
}

const defaultFilter: FilterState = {
  search: '',
  priority: 'all',
  tag: 'all',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      todos: {},
      filter: defaultFilter,
      darkMode: true,
      sidebarOpen: true,

      addTodo: (title, description, priority = 'medium', dueDate, tags = []) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        const newTodo: Todo = {
          id,
          title,
          description,
          status: 'todo',
          priority,
          tags,
          createdAt: now,
          updatedAt: now,
          dueDate,
          order: Object.keys(get().todos).length,
        };
        set((state) => ({
          todos: { ...state.todos, [id]: newTodo },
        }));
      },

      updateTodo: (id, updates) => {
        set((state) => ({
          todos: {
            ...state.todos,
            [id]: { ...state.todos[id], ...updates, updatedAt: new Date().toISOString() },
          },
        }));
      },

      deleteTodo: (id) => {
        set((state) => {
          const { [id]: _, ...rest } = state.todos;
          return { todos: rest };
        });
      },

      moveTodo: (id, status) => {
        const now = new Date().toISOString();
        set((state) => ({
          todos: {
            ...state.todos,
            [id]: {
              ...state.todos[id],
              status,
              updatedAt: now,
              completedAt: status === 'done' ? now : undefined,
            },
          },
        }));
      },

      reorderTodos: (status, startIndex, endIndex) => {
        const statusTodos = Object.values(get().todos)
          .filter((t) => t.status === status)
          .sort((a, b) => a.order - b.order);
        const [removed] = statusTodos.splice(startIndex, 1);
        statusTodos.splice(endIndex, 0, removed);
        const updates: Record<string, Todo> = { ...get().todos };
        statusTodos.forEach((todo, idx) => {
          updates[todo.id] = { ...todo, order: idx };
        });
        set({ todos: updates });
      },

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setFilter: (filter) =>
        set((state) => ({ filter: { ...state.filter, ...filter } })),

      clearCompleted: () => {
        set((state) => {
          const filtered = Object.fromEntries(
            Object.entries(state.todos).filter(([, t]) => t.status !== 'done')
          );
          return { todos: filtered };
        });
      },

      getFilteredTodos: () => {
        const { todos, filter } = get();
        let list = Object.values(todos);
        if (filter.search) {
          const q = filter.search.toLowerCase();
          list = list.filter(
            (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
          );
        }
        if (filter.priority !== 'all') list = list.filter((t) => t.priority === filter.priority);
        if (filter.tag !== 'all') list = list.filter((t) => t.tags.some((tag) => tag.id === filter.tag));

        const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
        list.sort((a, b) => {
          if (filter.sortBy === 'priority') {
            const diff = priorityWeight[b.priority] - priorityWeight[a.priority];
            return filter.sortOrder === 'asc' ? -diff : diff;
          }
          if (filter.sortBy === 'dueDate') {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            const diff = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
            return filter.sortOrder === 'asc' ? diff : -diff;
          }
          if (filter.sortBy === 'title') {
            const diff = a.title.localeCompare(b.title);
            return filter.sortOrder === 'asc' ? diff : -diff;
          }
          const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          return filter.sortOrder === 'asc' ? diff : -diff;
        });

        return list;
      },

      getStatsByStatus: (status) =>
        Object.values(get().todos).filter((t) => t.status === status),
    }),
    { name: 'taskflow-storage' }
  )
);
