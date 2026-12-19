const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.get('/products', (req, res) => {
  const maxPrice = req.query.maxPrice;

  try {
    let stmt;
    let products;

    if (maxPrice !== undefined) {
      stmt = db.prepare('SELECT * FROM products WHERE price < ?');
      products = stmt.all(maxPrice);
    } else {
      stmt = db.prepare('SELECT * FROM products');
      products = stmt.all();
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);