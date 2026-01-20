import React, { useState } from 'react';
import { apiFetch, setAuth } from '../api';

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      setAuth(data);
      onLogin(data);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing">
      <div className="landing-overlay" />
      <div className="landing-content">
        <div className="landing-left">
          <div className="brand">
            <div className="brand-mark">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
                <path d="M2 17L12 22L22 17V12L12 17L2 12V17Z" fill="currentColor"/>
              </svg>
            </div>
            <div className="brand-text">
              <h1>Hospital Queue</h1>
              <p>Efficient patient queue management system for hospital staff</p>
            </div>
          </div>

          <div className="login-credentials">
            <h3>Staff Login Credentials</h3>
            <div className="credentials-grid">
              <div className="credential-item">
                <span className="cred-role">Receptionist</span>
                <span className="cred-details">receptionist / password</span>
              </div>
              <div className="credential-item">
                <span className="cred-role">Dr. Rajesh Sharma</span>
                <span className="cred-details">dr-general / password</span>
              </div>
              <div className="credential-item">
                <span className="cred-role">Dr. Meera Nair</span>
                <span className="cred-details">dr-pediatrics / password</span>
              </div>
              <div className="credential-item">
                <span className="cred-role">Dr. Arjun Verma</span>
                <span className="cred-details">dr-cardiology / password</span>
              </div>
              <div className="credential-item">
                <span className="cred-role">Dr. Kavita Rao</span>
                <span className="cred-details">dr-orthopedics / password</span>
              </div>
              <div className="credential-item">
                <span className="cred-role">Dr. Sanjay Kulkarni</span>
                <span className="cred-details">dr-emergency / password</span>
              </div>
            </div>
          </div>
        </div>

        <div className="landing-right">
          <div className="card login-card">
            <div className="login-header">
              <h2>Sign In</h2>
              <p className="muted">Enter your credentials to access the portal</p>
            </div>

            <form onSubmit={handleSubmit} className="patient-form">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>

              {error && <div className="error-text">{error}</div>}

              <button type="submit" className="btn primary full-width" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

