const express = require('express');
const { getDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.get('/', (req, res) => {
  const db = getDb();
  const userId = req.userId;

  const totalItems = db.prepare(
    'SELECT COUNT(*) as count FROM collection_items WHERE user_id = ?'
  ).get(userId).count;

  const totalPieces = db.prepare(
    'SELECT COALESCE(SUM(quantity), 0) as total FROM collection_items WHERE user_id = ?'
  ).get(userId).total;

  const byType = db.prepare(
    'SELECT type, COUNT(*) as count, COALESCE(SUM(quantity), 0) as total_pieces FROM collection_items WHERE user_id = ? GROUP BY type'
  ).all(userId);

  const byCountry = db.prepare(
    'SELECT country, COUNT(*) as count FROM collection_items WHERE user_id = ? AND country IS NOT NULL GROUP BY country ORDER BY count DESC'
  ).all(userId);

  const byRarity = db.prepare(
    'SELECT rarity, COUNT(*) as count FROM collection_items WHERE user_id = ? GROUP BY rarity ORDER BY count DESC'
  ).all(userId);

  // Group by century
  const byCentury = db.prepare(`
    SELECT
      CASE
        WHEN year_exact IS NOT NULL THEN CAST((year_exact / 100) + 1 AS TEXT)
        WHEN year_range_start IS NOT NULL THEN CAST((year_range_start / 100) + 1 AS TEXT)
        ELSE 'Desconocido'
      END as century,
      COUNT(*) as count
    FROM collection_items
    WHERE user_id = ?
    GROUP BY century
    ORDER BY century
  `).all(userId);

  const recentItems = db.prepare(
    'SELECT id, type, country, denomination, image_front, created_at FROM collection_items WHERE user_id = ? ORDER BY created_at DESC LIMIT 5'
  ).all(userId);

  res.json({
    totalItems,
    totalPieces,
    countriesCount: byCountry.length,
    byType,
    byCountry,
    byRarity,
    byCentury,
    recentItems
  });
});

module.exports = router;
