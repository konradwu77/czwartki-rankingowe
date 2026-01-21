const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET SEASON STANDINGS
router.get('/:seasonId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ss.id, ss.user_id,
        u.username,
        ss.wins,
        ss.losses,
        ss.matches_played,
        ss.win_percentage,
        ROW_NUMBER() OVER (ORDER BY ss.wins DESC, ss.win_percentage DESC) as place
      FROM season_standings ss
      JOIN users u ON ss.user_id = u.id
      WHERE ss.season_id = $1
      ORDER BY ss.wins DESC, ss.win_percentage DESC
    `, [req.params.seasonId]);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET ALL SEASONS
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM seasons ORDER BY year DESC'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
