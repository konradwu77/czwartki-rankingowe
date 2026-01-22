import { useState, useEffect } from 'react';
import { tournamentService, userService } from '../services/api';
import '../styles/TournamentParticipants.css';

export default function TournamentParticipants({ tournamentId, onUpdate }) {
  const [participants, setParticipants] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (tournamentId) {
      fetchParticipants();
      fetchAvailableUsers();
    }
  }, [tournamentId]);

  const fetchParticipants = async () => {
    try {
      const response = await tournamentService.getParticipants(tournamentId);
      setParticipants(response.data);
      onUpdate?.(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await userService.getAll();
      const users = response.data.filter(u => u.role === 'user');
      setAvailableUsers(users);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAddParticipant = async (e) => {
    e.preventDefault();
    if (!selectedUser) {
      setMessage('Wybierz zawodnika');
      return;
    }

    try {
      setLoading(true);
      await tournamentService.addParticipant(tournamentId, parseInt(selectedUser));
      setMessage('✅ Zawodnik dodany!');
      setSelectedUser('');
      fetchParticipants();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Błąd');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveParticipant = async (userId) => {
    if (window.confirm('Usunąć tego zawodnika?')) {
      try {
        await tournamentService.removeParticipant(tournamentId, userId);
        setMessage('✅ Zawodnik usunięty!');
        fetchParticipants();
      } catch (error) {
        setMessage('Błąd');
      }
    }
  };

  const alreadyAdded = participants.map(p => p.id);

  return (
    <div className="participants-container">
      <h3>👥 Uczestnicy turnieju</h3>

      {message && (
        <div className={`msg ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleAddParticipant} className="add-participant-form">
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
        >
          <option value="">+ Dodaj zawodnika...</option>
          {availableUsers
            .filter(u => !alreadyAdded.includes(u.id))
            .map(u => (
              <option key={u.id} value={u.id}>
                {u.username}
              </option>
            ))}
        </select>
        <button type="submit" disabled={loading}>
          {loading ? 'Dodaję...' : 'Dodaj'}
        </button>
      </form>

      <div className="participants-list">
        {participants.length === 0 ? (
          <p className="empty">Brak uczestników</p>
        ) : (
          <div className="badges">
            {participants.map(p => (
              <div key={p.id} className="badge">
                {p.username}
                <button
                  onClick={() => handleRemoveParticipant(p.id)}
                  className="remove-btn"
                  title="Usuń"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
