import React, { useState, useEffect } from 'react';
import { TodoProvider } from './store/TodoContext';
import { AuthProvider } from './store/AuthContext';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import { useAuth } from './hooks/useAuth';
import './index.css';

const AppContent: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-ring">
          <div></div><div></div><div></div><div></div>
        </div>
        <p className="loading-text">Initializing...</p>
      </div>
    );
  }

  return isAuthenticated ? <Dashboard /> : <Login />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <TodoProvider>
        <AppContent />
      </TodoProvider>
    </AuthProvider>
  );
};

export default App;
