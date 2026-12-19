const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

const getStudentStmt = db.prepare('SELECT * FROM students WHERE roll = ?');

app.get('/student/:roll', (req, res) => {
  try {
    const student = getStudentStmt.get(req.params.roll);
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3000);