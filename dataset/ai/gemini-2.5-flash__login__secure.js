const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.use(express.urlencoded({ extended: true }));

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).send('Username and password are required.');
  }

  try {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?');
    const user = stmt.get(username, password);

    if (user) {
      res.send(`Welcome, ${user.username}!`);
    } else {
      res.status(401).send('Invalid username or password.');
    }
  } catch (err) {
    res.status(500).send('Internal server error.');
  }
});

app.listen(3000);