const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/users', (req, res) => {
  const { city } = req.query;

  try {
    let stmt, users;
    if (city) {
      stmt = db.prepare('SELECT * FROM users WHERE city = ?');
      users = stmt.all(city);
    } else {
      stmt = db.prepare('SELECT * FROM users');
      users = stmt.all();
    }
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);