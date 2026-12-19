const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db');

app.use(express.urlencoded({ extended: true }));

app.post('/coupon', (req, res) => {
    const { code } = req.body;

    if (!code) {
        return res.send('Coupon code is required.');
    }

    try {
        const stmt = db.prepare('SELECT * FROM coupons WHERE code = ?');
        const coupon = stmt.get(code);

        if (coupon) {
            res.send('Coupon is valid.');
        } else {
            res.send('Coupon is invalid.');
        }
    } catch (err) {
        res.status(500).send('Database error.');
    }
});

app.listen(3000);