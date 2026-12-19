const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/orders', (req, res) => {
  const { status } = req.query;

  try {
    let stmt;
    let orders;

    if (status !== undefined) {
      stmt = db.prepare('SELECT * FROM orders WHERE status = ?');
      orders = stmt.all(status);
    } else {
      stmt = db.prepare('SELECT * FROM orders');
      orders = stmt.all();
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);