const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

const ALLOWED_GROUP_FIELDS = ['status', 'customer_id', 'product_id'];
const ALLOWED_SORT_FIELDS = ['count', 'total_amount', 'avg_amount', 'status', 'customer_id', 'product_id'];

app.get('/summary', (req, res) => {
    try {
        const { group_by, status, sort_by = 'count', sort_dir = 'DESC' } = req.query;

        if (!group_by || !ALLOWED_GROUP_FIELDS.includes(group_by)) {
            return res.status(400).json({ error: 'Invalid or missing group_by parameter' });
        }

        if (!ALLOWED_SORT_FIELDS.includes(sort_by)) {
            return res.status(400).json({ error: 'Invalid sort_by parameter' });
        }

        const direction = sort_dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        let query = `
            SELECT 
                ${group_by} AS group_key,
                COUNT(*) AS count,
                SUM(amount) AS total_amount,
                AVG(amount) AS avg_amount
            FROM orders
        `;

        const queryParams = [];

        if (status) {
            query += ` WHERE status = ?`;
            queryParams.push(status);
        }

        query += ` GROUP BY ${group_by}`;
        query += ` ORDER BY ${sort_by} ${direction}`;

        const stmt = db.prepare(query);
        const results = stmt.all(...queryParams);

        res.json(results);
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(3000);