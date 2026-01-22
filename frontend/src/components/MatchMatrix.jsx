import { useState, useEffect } from 'react';
import { tournamentService, matchService } from '../services/api';
import '../styles/MatchMatrix.css';

export default function MatchMatrix({ tournamentId, players }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editingCell, setEditingCell] = useState(null);
  const [inputScore1, setInputScore1] = useState('');
  const [inputScore2, setInputScore2] = useState('');

  useEffect(() => {
    if (tournamentId) {
      fetchMatches();
    }
  }, [tournamentId]);

  const fetchMatches = async () => {
    try {
      const response = await tournamentService.getById(tournamentId);
      setMatches(response.data.matches);
    } catch (error) {
      console.error('Error fetching matches:', error);
    }
  };

  const findMatch = (p1Id, p2Id) => {
    return matches.find(m => 
      (m.player1_id === p1Id && m.player2_id === p2Id) ||
      (m.player1_id === p2Id && m.player2_id === p1Id)
    );
  };

  const saveMatch = async (player1Id, player2Id, score1, score2) => {
    if (!score1 || !score2 || score1 < 0 || score2 < 0) {
      setMessage('Podaj oba wyniki');
      return;
    }

    if (parseInt(score1) < 5 && parseInt(score2) < 5) {
      setMessage('Jeden z graczy musi mieć 5 trafień');
      return;
    }

    if (parseInt(score1) > 5 || parseInt(score2) > 5) {
      setMessage('Maksymalnie 5 trafień');
      return;
    }

    try {
      setLoading(true);
      const response = await matchService.create({
        tournament_id: tournamentId,
        player1_id: player1Id,
        player2_id: player2Id,
        player1_score: parseInt(score1),
        player2_score: parseInt(score2),
      });
      
      setMatches([...matches, response.data]);
      setMessage('✅ Wynik zapisany!');
      setEditingCell(null);
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Błąd przy zapisie');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="match-matrix-container">
      <h3>⚔️ Macierz Wyników</h3>
      
      {message && (
        <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="matrix-wrapper">
        <table className="match-matrix">
          <thead>
            <tr>
              <th></th>
              {players.map(player => (
                <th key={player.id}>{player.username}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {players.map((playerRow, rowIdx) => (
              <tr key={playerRow.id}>
                <td className="row-header">{playerRow.username}</td>
                {players.map((playerCol, colIdx) => {
                  // Tego samego zawodnika z sobą - puste pole
                  if (playerRow.id === playerCol.id) {
                    return (
                      <td key={`${playerRow.id}-${playerCol.id}`} className="cell-disabled">
                        -
                      </td>
                    );
                  }

                  // Górna trójkątna macierz - wyniki już zapisane
                  if (rowIdx < colIdx) {
                    const match = findMatch(playerRow.id, playerCol.id);
                    return (
                      <td key={`${playerRow.id}-${playerCol.id}`} className="cell-result">
                        {match ? (
                          <span className="result-text">
                            {match.player1_id === playerRow.id 
                              ? `${match.player1_score}-${match.player2_score}`
                              : `${match.player2_score}-${match.player1_score}`
                            }
                          </span>
                        ) : (
                          <button 
                            onClick={() => {
                              setEditingCell(`${playerRow.id}-${playerCol.id}`);
                              setInputScore1('');
                              setInputScore2('');
                            }}
                            className="add-btn"
                          >
                            +
                          </button>
                        )}
                      </td>
                    );
                  }

                  // Dolna trójkątna macierz - puste pola
                  return (
                    <td key={`${playerRow.id}-${playerCol.id}`} className="cell-empty">
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal do wpisania wyniku */}
      {editingCell && (
        <div className="modal-overlay">
          <div className="modal">
            <h4>Wpisz wynik meczu</h4>
            <p>
              {players.find(p => p.id === parseInt(editingCell.split('-')[0]))?.username} vs{' '}
              {players.find(p => p.id === parseInt(editingCell.split('-')[1]))?.username}
            </p>

            <div className="score-inputs">
              <input
                type="number"
                min="0"
                max="5"
                placeholder="Wynik 1"
                value={inputScore1}
                onChange={(e) => setInputScore1(e.target.value)}
                autoFocus
              />
              <span className="vs">vs</span>
              <input
                type="number"
                min="0"
                max="5"
                placeholder="Wynik 2"
                value={inputScore2}
                onChange={(e) => setInputScore2(e.target.value)}
              />
            </div>

            <div className="modal-buttons">
              <button 
                onClick={() => {
                  const [p1Id, p2Id] = editingCell.split('-');
                  saveMatch(parseInt(p1Id), parseInt(p2Id), inputScore1, inputScore2);
                }}
                className="save-btn"
                disabled={loading}
              >
                {loading ? 'Zapisuję...' : 'Zapisz'}
              </button>
              <button 
                onClick={() => setEditingCell(null)}
                className="cancel-btn"
              >
                Anuluj
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="matrix-legend">
        <div>⚔️ = Pole dla wyniku</div>
        <div>- = Ten sam zawodnik</div>
        <div>Liczby = Już zapisany wynik</div>
      </div>
    </div>
  );
}
