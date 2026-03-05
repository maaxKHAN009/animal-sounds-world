import express from 'express';
import { createServer as createViteServer } from 'vite';
import db from './src/db.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post('/api/auth/register', (req, res) => {
    const { username, password, country } = req.body;
    try {
      db.prepare('INSERT INTO users (username, password, country) VALUES (?, ?, ?)').run(username, password, country);
      res.json({ success: true, message: 'Registration request sent. Waiting for admin approval.' });
    } catch (e: any) {
      if (e.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: 'Username already exists' });
      } else {
        res.status(500).json({ error: 'Database error' });
      }
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password) as any;
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (user.status === 'pending') {
      return res.status(403).json({ error: 'Account pending admin approval' });
    }
    if (user.status === 'rejected') {
      return res.status(403).json({ error: 'Account rejected by admin' });
    }
    res.json({ success: true, user });
  });

  app.get('/api/admin/users', (req, res) => {
    const { username, password } = req.query;
    const admin = db.prepare('SELECT * FROM users WHERE username = ? AND password = ? AND is_admin = 1').get(username, password);
    if (!admin) return res.status(403).json({ error: 'Unauthorized' });

    const users = db.prepare('SELECT id, username, country, status, is_admin FROM users WHERE is_admin = 0').all();
    res.json({ users });
  });

  app.post('/api/admin/users/:id/status', (req, res) => {
    const { username, password, status } = req.body;
    const admin = db.prepare('SELECT * FROM users WHERE username = ? AND password = ? AND is_admin = 1').get(username, password);
    if (!admin) return res.status(403).json({ error: 'Unauthorized' });

    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ success: true });
  });

  app.get('/api/animals', (req, res) => {
    const animals = db.prepare('SELECT * FROM animals').all();
    res.json({ animals });
  });

  app.post('/api/animals', (req, res) => {
    const { user_id, x, y, real_name, custom_name, sound_data, image_data } = req.body;
    const result = db.prepare('INSERT INTO animals (user_id, x, y, real_name, custom_name, sound_data, image_data) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      user_id, x, y, real_name, custom_name, sound_data, image_data
    );
    res.json({ success: true, id: result.lastInsertRowid });
  });

  app.post('/api/animals/sync', (req, res) => {
    const { animals } = req.body;
    if (!animals || !Array.isArray(animals)) return res.json({ success: true });
    
    const stmt = db.prepare('INSERT INTO animals (user_id, x, y, real_name, custom_name, sound_data, image_data) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertMany = db.transaction((animalsData: any[]) => {
      for (const a of animalsData) {
        stmt.run(a.user_id, a.x, a.y, a.real_name, a.custom_name, a.sound_data, a.image_data);
      }
    });
    insertMany(animals);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
