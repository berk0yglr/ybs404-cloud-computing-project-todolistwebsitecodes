// src/App.tsx
import React, { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { useTodoStore } from './store/todoStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Board } from './components/Board';
import { AddTodoModal } from './components/AddTodoModal';
import './index.css';
import './App.css';

function App() {
  const { darkMode, sidebarOpen } = useTodoStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className={`app ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar />
      <div className="app-main">
        <Header />
        <Board />
      </div>
      <AddTodoModal />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: 'var(--priority-low)', secondary: 'transparent' } },
          error: { iconTheme: { primary: 'var(--priority-critical)', secondary: 'transparent' } },
        }}
      />
    </div>
  );
}

export default App;
