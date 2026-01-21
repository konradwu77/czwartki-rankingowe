import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import '../styles/LoginPage.css';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

const handleLogin = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    const response = await authService.login(username, password);
    
    console.log('Login response:', response.data);
    
    // Zapisz token i użytkownika
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));

    console.log('User role:', response.data.user.role);
    console.log('Token saved:', localStorage.getItem('token'));

    // Redirect na dashboard
    if (response.data.user.role === 'admin') {
      console.log('Redirecting to /admin');
      navigate('/admin');
    } else {
      console.log('Redirecting to /dashboard');
      navigate('/dashboard');
    }
  } catch (err) {
    console.error('Login error:', err);
    setError(err.response?.data?.error || 'Login failed');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Czwartki Rankingowe</h1>
        <p className="subtitle">Szermierka Systemem Rankingowym</p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}
