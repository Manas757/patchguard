const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

const ALLOWED_COLUMNS = ['id', 'name', 'price', 'created_at'];

app.get('/products', (req, res) => {
    let { sort, order } = req.query;

    let sortColumn = 'id';
    if (sort && typeof sort === 'string' && ALLOWED_COLUMNS.includes(sort.toLowerCase())) {
        sortColumn = sort.toLowerCase();
    }

    let sortOrder = 'ASC';
    if (order && typeof order === 'string' && order.toUpperCase() === 'DESC') {
        sortOrder = 'DESC';
    }

    try {
        const query = `SELECT * FROM products ORDER BY "${sortColumn}" ${sortOrder}`;
        const products = db.prepare(query).all();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(3000);