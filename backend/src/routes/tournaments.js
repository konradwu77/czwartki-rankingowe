const express = require('express');
const pool = require('../config/database');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

// GET ALL TOURNAMENTS
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.id, t.tournament_number, t.tournament_date, s.id as season_id, s.name as season_name
      FROM tournaments t
      JOIN seasons s ON t.season_id = s.id
      ORDER BY s.id DESC, t.tournament_date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET TOURNAMENT WITH MATCHES
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const tournament = await pool.query(
      'SELECT * FROM tournaments WHERE id = $1',
      [req.params.id]
    );

    if (tournament.rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Pobierz tylko USER'ów
    const players = await pool.query(
      'SELECT id, username FROM users WHERE role = $1 ORDER BY username',
      ['user']
    );

    const matches = await pool.query(`
      SELECT 
        m.id, m.player1_score, m.player2_score,
        u1.username as player1_name, m.player1_id,
        u2.username as player2_name, m.player2_id,
        uw.username as winner_name
      FROM matches m
      JOIN users u1 ON m.player1_id = u1.id
      JOIN users u2 ON m.player2_id = u2.id
      LEFT JOIN users uw ON m.winner_id = uw.id
      WHERE m.tournament_id = $1
      ORDER BY m.id
    `, [req.params.id]);

    res.json({
      tournament: tournament.rows[0],
      players: players.rows,
      matches: matches.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// CREATE TOURNAMENT (admin only)
router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { season_id, tournament_date, tournament_number } = req.body;

    if (!season_id || !tournament_date || !tournament_number) {
      return res.status(400).json({ error: 'All fields required' });
    }

    const result = await pool.query(
      'INSERT INTO tournaments (season_id, tournament_date, tournament_number) VALUES ($1, $2, $3) RETURNING *',
      [season_id, tournament_date, tournament_number]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE TOURNAMENT (admin only)
router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM tournaments WHERE id = $1', [req.params.id]);
    res.json({ message: 'Tournament deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/players', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, username
      FROM users
      WHERE role != 'admin'
      ORDER BY username
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ADD PARTICIPANT TO TOURNAMENT
router.post('/:id/participants', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { user_id } = req.body;
    const tournament_id = req.params.id;

    const result = await pool.query(
      'INSERT INTO tournament_participants (tournament_id, user_id) VALUES ($1, $2) RETURNING *',
      [tournament_id, user_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      res.status(400).json({ error: 'User already in tournament' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET TOURNAMENT PARTICIPANTS
router.get('/:id/participants', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.username
      FROM tournament_participants tp
      JOIN users u ON tp.user_id = u.id
      WHERE tp.tournament_id = $1
      ORDER BY u.username
    `, [req.params.id]);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// REMOVE PARTICIPANT FROM TOURNAMENT
router.delete('/:id/participants/:userId', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM tournament_participants WHERE tournament_id = $1 AND user_id = $2',
      [req.params.id, req.params.userId]
    );

    res.json({ message: 'Participant removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;
