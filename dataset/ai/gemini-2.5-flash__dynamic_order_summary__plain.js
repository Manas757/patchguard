const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.get('/summary', (req, res) => {
    try {
        const { group_by, status, sort_by = 'count', order = 'DESC' } = req.query;

        const allowedGroups = ['status', 'customer_id', 'product_id'];
        if (!group_by || !allowedGroups.includes(group_by)) {
            return res.status(400).json({ error: 'Invalid or missing group_by parameter. Allowed values: status, customer_id, product_id' });
        }

        const allowedSorts = ['count', 'total_amount', 'avg_amount'];
        const sortFieldMap = {
            count: 'order_count',
            total_amount: 'total_amount',
            avg_amount: 'avg_amount'
        };

        if (!allowedSorts.includes(sort_by)) {
            return res.status(400).json({ error: 'Invalid sort_by parameter. Allowed values: count, total_amount, avg_amount' });
        }

        const sortDirection = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        const actualSortField = sortFieldMap[sort_by];

        let query = `
            SELECT 
                ${group_by} AS group_key,
                COUNT(*) AS order_count,
                SUM(amount) AS total_amount,
                AVG(amount) AS avg_amount
            FROM orders
        `;

        const params = [];

        if (status) {
            query += ` WHERE status = ?`;
            params.push(status);
        }

        query += ` GROUP BY ${group_by}`;
        query += ` ORDER BY ${actualSortField} ${sortDirection}`;

        const stmt = db.prepare(query);
        const results = stmt.all(...params);

        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000);