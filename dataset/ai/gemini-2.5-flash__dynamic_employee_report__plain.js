const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

const ALLOWED_COLUMNS = ['id', 'name', 'department', 'email', 'salary', 'hire_date'];

app.get('/report', (req, res) => {
    try {
        let { columns, department } = req.query;

        let selectedColumns = ALLOWgedColumns = ALLOWED_COLUMNS;
        if (columns) {
            const requested = Array.isArray(columns) ? columns : columns.split(',');
            const valid = requested.map(c => c.trim()).filter(c => ALLOWED_COLUMNS.includes(c));
            if (valid.length > 0) {
                selectedColumns = valid;
            }
        }

        const queryCols = selectedColumns.map(c => `"${c}"`).join(', ');
        let query = `SELECT ${queryCols} FROM employees`;
        const params = [];

        if (department) {
            query += ` WHERE department = ?`;
            params.push(department);
        }

        const stmt = db.prepare(query);
        const rows = stmt.all(...params);

        res.json({
            count: rows.length,
            data: rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});