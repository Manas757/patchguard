const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.get('/search', (req, res) => {
    try {
        const { name, category, minPrice, maxPrice, sortBy, sortOrder } = req.query;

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
            const parsedMin = Number(minPrice);
            if (Number.isNaN(parsedMin)) {
                return res.status(400).json({ error: 'Invalid minPrice parameter' });
            }
            query += ' AND price >= ?';
            params.push(parsedMin);
        }

        if (maxPrice !== undefined && maxPrice !== '') {
            const parsedMax = Number(maxPrice);
            if (Number.isNaN(parsedMax)) {
                return res.status(400).json({ error: 'Invalid maxPrice parameter' });
            }
            query += ' AND price <= ?';
            params.push(parsedMax);
        }

        const allowedSortColumns = ['name', 'price', 'category', 'id'];
        const sortColumn = allowedSortColumns.includes(sortBy) ? sortBy : 'id';

        const order = sortOrder && sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        query += ` ORDER BY ${sortColumn} ${order}`;

        const stmt = db.prepare(query);
        const results = stmt.all(...params);

        res.json(results);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(3000);