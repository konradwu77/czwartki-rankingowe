import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { standingsService } from '../services/api';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    fetchSeasons();
  }, []);

  useEffect(() => {
    if (selectedSeason) {
      fetchStandings(selectedSeason);
    }
  }, [selectedSeason]);

  const fetchSeasons = async () => {
    try {
      const response = await standingsService.getAll();
      setSeasons(response.data);
      if (response.data.length > 0) {
        setSelectedSeason(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching seasons:', error);
    }
  };

  const fetchStandings = async (seasonId) => {
    try {
      setLoading(true);
      const response = await standingsService.getBySeason(seasonId);
      setStandings(response.data);
    } catch (error) {
      console.error('Error fetching standings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Czwartki Rankingowe</h1>
        <div className="header-right">
          <span className="user-info">
            👤 {user?.username} ({user?.role})
          </span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="controls">
          <label>Sezon:</label>
          <select
            value={selectedSeason || ''}
            onChange={(e) => setSelectedSeason(parseInt(e.target.value))}
          >
            {seasons.map((season) => (
              <option key={season.id} value={season.id}>
                {season.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="loading">Ładowanie...</p>
        ) : standings.length === 0 ? (
          <p className="no-data">Brak wyników dla tego sezonu</p>
        ) : (
          <table className="standings-table">
            <thead>
              <tr>
                <th>Miejsce</th>
                <th>Zawodnik</th>
                <th>Wygrane</th>
                <th>Przegrane</th>
                <th>Mecze</th>
                <th>% Wygranych</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row) => (
                <tr key={row.id}>
                  <td className="place">{row.place}</td>
                  <td className="username">{row.username}</td>
                  <td>{row.wins}</td>
                  <td>{row.losses}</td>
                  <td>{row.matches_played}</td>
                  <td className="percentage">{row.win_percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}
