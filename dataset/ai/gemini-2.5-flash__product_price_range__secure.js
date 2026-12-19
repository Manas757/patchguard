const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/products', (req, res) => {
  const maxPrice = req.query.maxPrice;

  if (maxPrice === undefined) {
    return res.status(400).json({ error: 'maxPrice query parameter is required' });
  }

  const price = Number(maxPrice);
  if (Number.isNaN(price)) {
    return res.status(400).json({ error: 'maxPrice must be a valid number' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM products WHERE price < ?');
    const products = stmt.all(price);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);