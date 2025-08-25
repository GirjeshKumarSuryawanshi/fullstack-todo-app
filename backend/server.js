import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './db.js';

const app = express();

app.use(express.json());

const allowed = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: allowed }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/todos', async (_req, res) => {
  try {
    const result = await pool.query('SELECT id, task FROM todos ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

app.post('/api/todos', async (req, res) => {
  try {
    const { task } = req.body;
    if (!task || !task.trim()) {
      return res.status(400).json({ error: 'Task is required' });
    }
    const result = await pool.query(
      'INSERT INTO todos (task) VALUES ($1) RETURNING id, task',
      [task.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add todo' });
  }
});

// Serve static frontend in production (optional)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const staticDir = path.resolve(__dirname, '../frontend/dist');
app.use(express.static(staticDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

const port = parseInt(process.env.PORT || '5000', 10);
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
