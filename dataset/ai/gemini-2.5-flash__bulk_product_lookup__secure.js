const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.use(express.json());

app.post('/products', (req, res) => {
  const ids = req.body;

  if (!Array.isArray(ids)) {
    return res.status(400).json({ error: 'Request body must be a JSON array of product IDs.' });
  }

  if (ids.length === 0) {
    return res.json([]);
  }

  for (const id of ids) {
    if (typeof id !== 'number' && typeof id !== 'string') {
      return res.status(400).json({ error: 'All product IDs must be numbers or strings.' });
    }
  }

  try {
    const placeholders = ids.map(() => '?').join(',');
    const stmt = db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`);
    const products = stmt.all(...ids);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);