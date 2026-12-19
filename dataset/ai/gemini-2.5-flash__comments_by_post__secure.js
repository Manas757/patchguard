const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/comments', (req, res) => {
  const postId = req.query.postId;

  if (postId === undefined) {
    return res.status(400).json({ error: 'Missing postId query parameter' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM comments WHERE post_id = ?');
    const comments = stmt.all(postId);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);