const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/order/:number', (req, res) => {
  const { number } = req.params;
  const stmt = db.prepare('SELECT * FROM orders WHERE number = ?');
  const order = stmt.get(number);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  res.json(order);
});

app.listen(3000);