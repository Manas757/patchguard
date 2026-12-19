const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

const ALLOWED_COLUMNS = ['id', 'name', 'price', 'category', 'created_at'];

app.get('/products', (req, res) => {
    let { sortBy, order } = req.query;

    let sortColumn = 'id';
    if (sortBy && ALLOWED_COLUMNS.includes(sortBy)) {
        sortColumn = sortBy;
    }

    let sortOrder = 'ASC';
    if (order && order.toUpperCase() === 'DESC') {
        sortOrder = 'DESC';
    }

    try {
        const query = `SELECT * FROM products ORDER BY ${sortColumn} ${sortOrder}`;
        const products = db.prepare(query).all();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});