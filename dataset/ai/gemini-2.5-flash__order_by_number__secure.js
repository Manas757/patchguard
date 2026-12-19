const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

const getOrderStmt = db.prepare('SELECT * FROM orders WHERE number = ?');

app.get('/order/:number', (req, res) => {
  try {
    const orderNumber = req.params.number;
    const order = getOrderStmt.get(orderNumber);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json(order);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);