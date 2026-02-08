const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');
const { uploadImages } = require('../middleware/upload');

const router = express.Router();

router.use(authMiddleware);

// List all items with optional filters
router.get('/', (req, res) => {
  const db = getDb();
  const { type, country, rarity, century, search } = req.query;

  let query = 'SELECT * FROM collection_items WHERE user_id = ?';
  const params = [req.userId];

  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }
  if (country) {
    query += ' AND country = ?';
    params.push(country);
  }
  if (rarity) {
    query += ' AND rarity = ?';
    params.push(rarity);
  }
  if (century) {
    const centuryNum = parseInt(century);
    const startYear = (centuryNum - 1) * 100;
    const endYear = centuryNum * 100;
    query += ' AND ((year_exact >= ? AND year_exact < ?) OR (year_range_start >= ? AND year_range_start < ?))';
    params.push(startYear, endYear, startYear, endYear);
  }
  if (search) {
    query += ' AND (country LIKE ? OR denomination LIKE ? OR comments LIKE ? OR material LIKE ? OR ai_summary LIKE ?)';
    const searchPattern = `%${search}%`;
    params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
  }

  query += ' ORDER BY created_at DESC';

  const items = db.prepare(query).all(...params);
  res.json({ items });
});

// Get single item
router.get('/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM collection_items WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);

  if (!item) {
    return res.status(404).json({ error: 'Ítem no encontrado' });
  }
  res.json({ item });
});

// Create item
router.post('/', uploadImages, (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const {
    type, country, year_exact, year_range_start, year_range_end,
    estimated_age, rarity, rarity_confidence, quantity,
    denomination, material, condition_grade, comments,
    ai_summary, ai_history, ai_period, ai_context, ai_raw_analysis
  } = req.body;

  if (!type || !['coin', 'banknote'].includes(type)) {
    return res.status(400).json({ error: 'Tipo debe ser "coin" o "banknote"' });
  }

  const imageFront = req.files?.image_front?.[0]?.filename || null;
  const imageBack = req.files?.image_back?.[0]?.filename || null;

  db.prepare(`
    INSERT INTO collection_items (
      id, user_id, type, country, year_exact, year_range_start, year_range_end,
      estimated_age, rarity, rarity_confidence, quantity,
      denomination, material, condition_grade, comments,
      image_front, image_back,
      ai_summary, ai_history, ai_period, ai_context, ai_raw_analysis
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, req.userId, type, country || null,
    year_exact ? parseInt(year_exact) : null,
    year_range_start ? parseInt(year_range_start) : null,
    year_range_end ? parseInt(year_range_end) : null,
    estimated_age || null,
    rarity || 'unknown',
    rarity_confidence || 'unknown',
    quantity ? parseInt(quantity) : 1,
    denomination || null,
    material || null,
    condition_grade || null,
    comments || null,
    imageFront, imageBack,
    ai_summary || null, ai_history || null,
    ai_period || null, ai_context || null,
    ai_raw_analysis || null
  );

  const item = db.prepare('SELECT * FROM collection_items WHERE id = ?').get(id);
  res.status(201).json({ item });
});

// Update item
router.put('/:id', uploadImages, (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM collection_items WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Ítem no encontrado' });
  }

  const {
    type, country, year_exact, year_range_start, year_range_end,
    estimated_age, rarity, rarity_confidence, quantity,
    denomination, material, condition_grade, comments,
    ai_summary, ai_history, ai_period, ai_context, ai_raw_analysis
  } = req.body;

  const imageFront = req.files?.image_front?.[0]?.filename || existing.image_front;
  const imageBack = req.files?.image_back?.[0]?.filename || existing.image_back;

  db.prepare(`
    UPDATE collection_items SET
      type = ?, country = ?, year_exact = ?, year_range_start = ?, year_range_end = ?,
      estimated_age = ?, rarity = ?, rarity_confidence = ?, quantity = ?,
      denomination = ?, material = ?, condition_grade = ?, comments = ?,
      image_front = ?, image_back = ?,
      ai_summary = ?, ai_history = ?, ai_period = ?, ai_context = ?, ai_raw_analysis = ?,
      updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `).run(
    type || existing.type,
    country ?? existing.country,
    year_exact ? parseInt(year_exact) : existing.year_exact,
    year_range_start ? parseInt(year_range_start) : existing.year_range_start,
    year_range_end ? parseInt(year_range_end) : existing.year_range_end,
    estimated_age ?? existing.estimated_age,
    rarity || existing.rarity,
    rarity_confidence || existing.rarity_confidence,
    quantity ? parseInt(quantity) : existing.quantity,
    denomination ?? existing.denomination,
    material ?? existing.material,
    condition_grade ?? existing.condition_grade,
    comments ?? existing.comments,
    imageFront, imageBack,
    ai_summary ?? existing.ai_summary,
    ai_history ?? existing.ai_history,
    ai_period ?? existing.ai_period,
    ai_context ?? existing.ai_context,
    ai_raw_analysis ?? existing.ai_raw_analysis,
    req.params.id, req.userId
  );

  const item = db.prepare('SELECT * FROM collection_items WHERE id = ?').get(req.params.id);
  res.json({ item });
});

// Delete item
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM collection_items WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Ítem no encontrado' });
  }

  db.prepare('DELETE FROM collection_items WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ message: 'Ítem eliminado correctamente' });
});

module.exports = router;
