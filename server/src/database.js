const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '..', 'coinvault.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS collection_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('coin', 'banknote')),
      country TEXT,
      year_exact INTEGER,
      year_range_start INTEGER,
      year_range_end INTEGER,
      estimated_age TEXT,
      rarity TEXT CHECK(rarity IN ('common', 'uncommon', 'rare', 'very_rare', 'extremely_rare', 'unknown')),
      rarity_confidence TEXT CHECK(rarity_confidence IN ('confirmed', 'estimated', 'unknown')),
      quantity INTEGER DEFAULT 1,
      denomination TEXT,
      material TEXT,
      condition_grade TEXT,
      comments TEXT,
      image_front TEXT,
      image_back TEXT,
      ai_summary TEXT,
      ai_history TEXT,
      ai_period TEXT,
      ai_context TEXT,
      ai_raw_analysis TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_items_user ON collection_items(user_id);
    CREATE INDEX IF NOT EXISTS idx_items_type ON collection_items(type);
    CREATE INDEX IF NOT EXISTS idx_items_country ON collection_items(country);
    CREATE INDEX IF NOT EXISTS idx_items_rarity ON collection_items(rarity);
  `);
}

module.exports = { getDb };
