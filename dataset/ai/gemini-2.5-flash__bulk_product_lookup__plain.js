const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.use(express.json());

app.post('/products', (req, res) => {
  const productIds = req.body;

  if (!Array.isArray(productIds)) {
    return res.status(400).json({ error: 'Request body must be an array of product IDs' });
  }

  if (productIds.length === 0) {
    return res.json([]);
  }

  try {
    const placeholders = productIds.map(() => '?').join(',');
    const stmt = db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`);
    const products = stmt.all(productIds);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);