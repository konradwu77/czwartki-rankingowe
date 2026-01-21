const express = require('express');
const pool = require('../config/database');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

// ADD MATCH (admin only)
router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { tournament_id, player1_id, player2_id, player1_score, player2_score } = req.body;

    // Validacja
    if (player1_id === player2_id) {
      return res.status(400).json({ error: 'Players must be different' });
    }
    if (player1_score > 5 || player2_score > 5) {
      return res.status(400).json({ error: 'Score cannot exceed 5' });
    }
    if (player1_score < 5 && player2_score < 5) {
      return res.status(400).json({ error: 'One player must have exactly 5 points' });
    }

    // Ustal zwycięzcę
    const winner_id = player1_score === 5 ? player1_id : player2_id;

    // Dodaj mecz
    const result = await pool.query(
      `INSERT INTO matches (tournament_id, player1_id, player2_id, player1_score, player2_score, winner_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [tournament_id, player1_id, player2_id, player1_score, player2_score, winner_id]
    );

    // Przelicz ranking
    const tournament = await pool.query(
      'SELECT season_id FROM tournaments WHERE id = $1',
      [tournament_id]
    );
    await updateSeasonStandings(tournament.rows[0].season_id);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE MATCH (admin only)
router.put('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { player1_score, player2_score } = req.body;

    // Validacja
    if (player1_score > 5 || player2_score > 5) {
      return res.status(400).json({ error: 'Score cannot exceed 5' });
    }
    if (player1_score < 5 && player2_score < 5) {
      return res.status(400).json({ error: 'One player must have exactly 5 points' });
    }

    // Pobierz mecz aby znać tournament_id
    const matchData = await pool.query(
      'SELECT tournament_id, player1_id, player2_id FROM matches WHERE id = $1',
      [req.params.id]
    );

    if (matchData.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }

    const winner_id = player1_score === 5 ? matchData.rows[0].player1_id : matchData.rows[0].player2_id;

    const result = await pool.query(
      `UPDATE matches 
       SET player1_score = $1, player2_score = $2, winner_id = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [player1_score, player2_score, winner_id, req.params.id]
    );

    // Przelicz ranking
    const tournament = await pool.query(
      'SELECT season_id FROM tournaments WHERE id = $1',
      [matchData.rows[0].tournament_id]
    );
    await updateSeasonStandings(tournament.rows[0].season_id);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE MATCH (admin only)
router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const match = await pool.query(
      'SELECT tournament_id FROM matches WHERE id = $1',
      [req.params.id]
    );

    if (match.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }

    await pool.query('DELETE FROM matches WHERE id = $1', [req.params.id]);

    // Przelicz ranking
    const tournament = await pool.query(
      'SELECT season_id FROM tournaments WHERE id = $1',
      [match.rows[0].tournament_id]
    );
    await updateSeasonStandings(tournament.rows[0].season_id);

    res.json({ message: 'Match deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// FUNKCJA - Przeliczanie rankingu
async function updateSeasonStandings(seasonId) {
  try {
    // Pobierz wszystkich graczy w sezonie
    const players = await pool.query(`
      SELECT DISTINCT u.id, u.username
      FROM users u
      JOIN matches m ON (u.id = m.player1_id OR u.id = m.player2_id)
      JOIN tournaments t ON m.tournament_id = t.id
      WHERE t.season_id = $1
    `, [seasonId]);

    // Dla każdego gracza przelicz statystyki
    for (const player of players.rows) {
      const stats = await pool.query(`
        SELECT 
          COUNT(*) as matches_played,
          SUM(CASE WHEN winner_id = $1 THEN 1 ELSE 0 END) as wins
        FROM matches m
        JOIN tournaments t ON m.tournament_id = t.id
        WHERE t.season_id = $2 AND (m.player1_id = $1 OR m.player2_id = $1)
      `, [player.id, seasonId]);

      const matches = parseInt(stats.rows[0].matches_played) || 0;
      const wins = parseInt(stats.rows[0].wins) || 0;
      const losses = matches - wins;
      const winPercentage = matches > 0 ? ((wins / matches) * 100).toFixed(2) : 0;

      // Upsert w standings
      await pool.query(`
        INSERT INTO season_standings (season_id, user_id, wins, losses, matches_played, win_percentage)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (season_id, user_id) 
        DO UPDATE SET 
          wins = $3, 
          losses = $4,
          matches_played = $5,
          win_percentage = $6,
          updated_at = CURRENT_TIMESTAMP
      `, [seasonId, player.id, wins, losses, matches, winPercentage]);
    }
  } catch (error) {
    console.error('Error updating standings:', error);
  }
}

module.exports = router;
