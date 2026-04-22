import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const Login: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setLoading(true); setError('');
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="brand-logo">✦ Taskflow</div>
        <p className="brand-tagline">
          A cloud-native todo app built for Kubernetes microservice architecture.
        </p>
        <div className="brand-features">
          {[
            'Microservice architecture',
            'Kubernetes-native deployment',
            'Horizontal pod autoscaling',
            'API Gateway with JWT auth',
            'Cloud-agnostic (GKE / EKS / AKS)',
          ].map(f => (
            <div key={f} className="brand-feature">
              <span className="feature-dot" />
              {f}
            </div>
          ))}
        </div>
      </div>

      <div className="login-form-area">
        <div className="login-card">
          <h2>Welcome back</h2>
          <p>Sign in to your workspace</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {error && (
              <p style={{ color: 'var(--accent-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
                {error}
              </p>
            )}

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          <div className="demo-note">
            Demo mode — enter any email & password to continue
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
