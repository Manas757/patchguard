const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/users', (req, res) => {
  const city = req.query.city;

  if (typeof city !== 'string' || !city.trim()) {
    return res.status(400).json({ error: 'City query parameter is required and must be a string.' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM users WHERE city = ?');
    const users = stmt.all(city.trim());
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);