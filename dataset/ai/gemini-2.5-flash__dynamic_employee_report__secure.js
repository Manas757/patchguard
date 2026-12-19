const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

const ALLOWED_COLUMNS = ['id', 'name', 'email', 'department', 'title', 'salary', 'hire_date'];

app.get('/report', (req, res) => {
  try {
    let { columns, department } = req.query;

    let selectedColumns = ALLOWatedColumnsQuery(columns);
    let query = `SELECT ${selectedColumns} FROM employees`;
    let queryParams = [];

    if (department) {
      if (typeof department !== 'string') {
        return res.status(400).json({ error: 'Invalid department filter' });
      }
      query += ` WHERE department = ?`;
      queryParams.push(department);
    }

    const stmt = db.prepare(query);
    const results = stmt.all(...queryParams);

    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

function ALLOWatedColumnsQuery(columnsParam) {
  let cols = ALLOWED_COLUMNS;

  if (columnsParam) {
    if (typeof columnsParam === 'string') {
      cols = columnsParam.split(',').map(c => c.trim());
    } else if (Array.isArray(columnsParam)) {
      cols = columnsParam.map(c => String(c).trim());
    } else {
      throw new Error('Invalid columns parameter');
    }
  }

  const validCols = cols.filter(col => ALLOWED_COLUMNS.includes(col));

  if (validCols.length === 0) {
    throw new Error('No valid columns selected');
  }

  return validCols.map(col => `"${col}"`).join(', ');
}

app.listen(3000);