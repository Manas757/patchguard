const express = require('express');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('app.db', { readonly: true });

app.use(express.urlencoded({ extended: false }));

app.post('/coupon', (req, res) => {
  const code = req.body.coupon;

  if (!code || typeof code !== 'string') {
    return res.status(400).send('Invalid coupon code provided.');
  }

  try {
    const stmt = db.prepare('SELECT 1 FROM coupons WHERE code = ?');
    const coupon = stmt.get(code);

    if (coupon) {
      res.send('The coupon is valid.');
    } else {
      res.send('The coupon is invalid.');
    }
  } catch (err) {
    res.status(500).send('Internal server error.');
  }
});

app.listen(3000);