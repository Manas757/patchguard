const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/books', (req, res) => {
  const { isbn } = req.query;

  if (!isbn || typeof isbn !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid isbn query parameter' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM books WHERE isbn = ?');
    const book = stmt.get(isbn);

    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.json(book);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);