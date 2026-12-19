const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.use(express.urlencoded({ extended: true }));

app.post('/ticket', (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).send('Ticket code is required');
  }

  try {
    const stmt = db.prepare('SELECT * FROM tickets WHERE code = ?');
    const ticket = stmt.get(code);

    if (!ticket) {
      return res.status(404).send('Ticket not found');
    }

    res.json(ticket);
  } catch (err) {
    res.status(500).send('Internal server error');
  }
});

app.listen(3000);