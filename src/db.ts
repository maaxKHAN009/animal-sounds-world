import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', 'game.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    country TEXT,
    status TEXT DEFAULT 'pending',
    is_admin BOOLEAN DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS animals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    x REAL,
    y REAL,
    real_name TEXT,
    custom_name TEXT,
    sound_data TEXT,
    image_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Create admin user if not exists
const adminExists = db.prepare('SELECT * FROM users WHERE username = ?').get('maghaz._.khan');
if (!adminExists) {
  db.prepare('INSERT INTO users (username, password, country, status, is_admin) VALUES (?, ?, ?, ?, ?)').run(
    'maghaz._.khan',
    'ubuntu099009',
    'AdminLand',
    'approved',
    1
  );
}

export default db;
