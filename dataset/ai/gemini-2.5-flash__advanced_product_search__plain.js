const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.get('/search', (req, res) => {
  try {
    let { name, category, minPrice, maxPrice, sortBy, sortOrder } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (name) {
      query += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (minPrice !== undefined && minPrice !== '') {
      query += ' AND price >= ?';
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      query += ' AND price <= ?';
      params.push(Number(maxPrice));
    }

    const allowedSortFields = ['name', 'price', 'category'];
    if (sortBy && allowedSortFields.includes(sortBy)) {
      const order = sortOrder && sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
      query += ` ORDER BY ${sortBy} ${order}`;
    }

    const stmt = db.prepare(query);
    const results = stmt.all(...params);

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);