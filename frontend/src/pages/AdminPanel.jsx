import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { userService, tournamentService, matchService, standingsService } from '../services/api';
import '../styles/AdminPanel.css';

export default function AdminPanel() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [seasons, setSeasons] = useState([]);

  // Form states
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('user');

  const [newTournamentDate, setNewTournamentDate] = useState('');
  const [newTournamentNumber, setNewTournamentNumber] = useState('');
  const [newSeasonId, setNewSeasonId] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (tab === 'users') fetchUsers();
    if (tab === 'tournaments') {
      fetchTournaments();
      fetchSeasons();
    }
  }, [tab]);

  const fetchUsers = async () => {
    try {
      const response = await userService.getAll();
      setUsers(response.data);
    } catch (error) {
      console.error('Error:', error);
      setMessage('Error loading users');
    }
  };

  const fetchTournaments = async () => {
    try {
      const response = await tournamentService.getAll();
      setTournaments(response.data);
    } catch (error) {
      console.error('Error:', error);
      setMessage('Error loading tournaments');
    }
  };

  const fetchSeasons = async () => {
    try {
      const response = await standingsService.getAll();
      setSeasons(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUsername || !newEmail || !newPassword) {
      setMessage('Please fill all fields');
      return;
    }

    try {
      setLoading(true);
      await userService.create({
        username: newUsername,
        email: newEmail,
        password: newPassword,
        role: newRole,
      });
      setMessage('User added successfully!');
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('user');
      fetchUsers();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error adding user');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await userService.delete(id);
        setMessage('User deleted!');
        fetchUsers();
      } catch (error) {
        setMessage('Error deleting user');
      }
    }
  };

  const handleAddTournament = async (e) => {
    e.preventDefault();
    if (!newSeasonId || !newTournamentDate || !newTournamentNumber) {
      setMessage('Please fill all fields');
      return;
    }

    try {
      setLoading(true);
      await tournamentService.create({
        season_id: parseInt(newSeasonId),
        tournament_date: newTournamentDate,
        tournament_number: parseInt(newTournamentNumber),
      });
      setMessage('Tournament added successfully!');
      setNewTournamentDate('');
      setNewTournamentNumber('');
      setNewSeasonId('');
      fetchTournaments();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error adding tournament');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTournament = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await tournamentService.delete(id);
        setMessage('Tournament deleted!');
        fetchTournaments();
      } catch (error) {
        setMessage('Error deleting tournament');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Admin Panel</h1>
        <div className="header-right">
          <span>👤 {user?.username}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <nav className="admin-tabs">
        <button
          className={tab === 'users' ? 'active' : ''}
          onClick={() => setTab('users')}
        >
          Users
        </button>
        <button
          className={tab === 'tournaments' ? 'active' : ''}
          onClick={() => setTab('tournaments')}
        >
          Tournaments
        </button>
      </nav>

      <main className="admin-main">
        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        {tab === 'users' && (
          <section className="users-section">
            <h2>Manage Users</h2>

            <form onSubmit={handleAddUser} className="admin-form">
              <h3>Add New User</h3>
              <input
                type="text"
                placeholder="Username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add User'}
              </button>
            </form>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'tournaments' && (
          <section className="tournaments-section">
            <h2>Manage Tournaments</h2>

            <form onSubmit={handleAddTournament} className="admin-form">
              <h3>Add New Tournament</h3>
              <select
                value={newSeasonId}
                onChange={(e) => setNewSeasonId(e.target.value)}
                required
              >
                <option value="">Select Season</option>
                {seasons.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={newTournamentDate}
                onChange={(e) => setNewTournamentDate(e.target.value)}
                required
              />
              <input
                type="number"
                placeholder="Tournament Number"
                value={newTournamentNumber}
                onChange={(e) => setNewTournamentNumber(e.target.value)}
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Tournament'}
              </button>
            </form>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tournament #</th>
                  <th>Date</th>
                  <th>Season</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tournaments.map((t) => (
                  <tr key={t.id}>
                    <td>{t.tournament_number}</td>
                    <td>{t.tournament_date}</td>
                    <td>{t.season_name}</td>
                    <td>
                      <button
                        onClick={() => handleDeleteTournament(t.id)}
                        className="delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}
