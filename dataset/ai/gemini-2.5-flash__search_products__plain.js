const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.get('/search', (req, res) => {
  const name = req.query.name;

  if (!name) {
    return res.status(400).json({ error: 'Name query parameter is required' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM products WHERE name LIKE ?');
    const products = stmt.all(`%${name}%`);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);