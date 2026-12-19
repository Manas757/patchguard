const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.use(express.json());

app.post('/employee', (req, res) => {
  const { email } = req.body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Valid email is required in the JSON body.' });
  }

  try {
    const stmt = db.prepare('SELECT * FROM employees WHERE email = ?');
    const employee = stmt.get(email);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    return res.json(employee);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

app.listen(3000);