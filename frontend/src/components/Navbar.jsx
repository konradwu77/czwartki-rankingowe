import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          ⚔️ Czwartki Rankingowe
        </Link>

        <div className="navbar-links">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">📊 Ranking</Link>
              <Link to="/profile">👤 Profil</Link>
              {user?.role === 'admin' && (
                <Link to="/admin">⚙️ Admin</Link>
              )}
              <button onClick={handleLogout} className="btn-logout">
                Wyloguj się
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Zaloguj się</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
