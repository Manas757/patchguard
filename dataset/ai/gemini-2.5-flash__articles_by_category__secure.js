const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/articles', (req, res) => {
  const category = req.query.category;

  if (!category || typeof category !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid category query parameter' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM articles WHERE category = ?');
    const articles = stmt.all(category);
    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);