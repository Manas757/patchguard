const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.get('/articles', (req, res) => {
  const { category } = req.query;

  try {
    let stmt, articles;
    if (category) {
      stmt = db.prepare('SELECT * FROM articles WHERE category = ?');
      articles = stmt.all(category);
    } else {
      stmt = db.prepare('SELECT * FROM articles');
      articles = stmt.all();
    }
    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000);