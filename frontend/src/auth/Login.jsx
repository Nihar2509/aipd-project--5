import { useState } from 'react';
import { login, saveAuthData } from '../services/authService';
import './Login.css';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);

      if (!data.success) {
        setError(data.message || 'Login failed.');
        return;
      }

      if (data.user.role !== 'admin') {
        setError('Only administrators can access this portal.');
        return;
      }

      // Save token and user information
      saveAuthData(data);

      // Notify App that login succeeded
      onLogin(data.user);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to login. Please check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          📋
        </div>

        <h1>Exam Duty Roster</h1>

        <p className="login-subtitle">
          Administrator Login
        </p>

        <form onSubmit={handleSubmit}>

          <div className="login-field">
            <label htmlFor="login-email">
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-password">
              Password
            </label>

            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="login-footer">
          Secure administrator access
        </p>

      </div>
    </div>
  );
}

export default Login;