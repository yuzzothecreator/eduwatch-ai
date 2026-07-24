'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandLogo, IconLock, IconArrowRight, IconAlertTriangle } from '@/components/icons';
import ThemeToggle from '@/components/theme-toggle';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { role: 'Admin', email: 'admin@eduwatch.ac.tz', password: 'password123' },
    { role: 'Teacher', email: 'fatma.hassan@udsm.ac.tz', password: 'password123' },
    { role: 'Head of Department', email: 'joseph.makundi@udsm.ac.tz', password: 'password123' },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }

      if (data.user.role === 'admin' || data.user.role === 'hod') {
        router.push('/dashboard');
      } else {
        router.push('/teacher');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="theme-toggle-float">
        <ThemeToggle />
      </div>
      <div className="login-container">
        <div className="login-card glass-card">
          <div className="login-brand">
            <div className="login-brand-icon">
              <BrandLogo size={56} />
            </div>
            <h1>EduWatch AI</h1>
            <p>Academic Session Monitoring Platform</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@university.ac.tz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="form-error">
                <IconAlertTriangle size={14} /> {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              style={{ marginTop: '16px' }}
            >
              {loading ? (
                <>
                  <span className="loading-spinner" style={{ width: 16, height: 16 }}></span>
                  Signing in...
                </>
              ) : (
                <><IconLock size={16} /> Sign In</>
              )}
            </button>
          </form>

          <div className="login-demo">
            <div className="login-demo-title">Quick Demo Access</div>
            <div className="login-demo-cards">
              {demoAccounts.map((account, i) => (
                <div
                  key={i}
                  className="demo-account"
                  onClick={() => fillDemo(account)}
                >
                  <div className="demo-account-info">
                    <div className="demo-account-role">{account.role}</div>
                    <div className="demo-account-email">{account.email}</div>
                  </div>
                  <span style={{ color: 'var(--primary-400)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Fill <IconArrowRight size={12} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px', marginTop: '24px' }}>
          Designed for Tanzanian Educational Institutions
        </p>
      </div>
    </div>
  );
}

