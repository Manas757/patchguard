const express = require('express');
const app = express();

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.get('/confirmation', (req, res) => {
  const customerName = req.query.name;
  const orderId = req.query.orderId;

  if (!customerName || !orderId) {
    res.status(400).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bad Request</title>
        </head>
        <body>
          <h1>Bad Request</h1>
          <p>Please provide both 'name' and 'orderId' in the query string.</p>
        </body>
      </html>
    `);
    return;
  }

  const safeName = escapeHtml(customerName);
  const safeOrderId = escapeHtml(orderId);

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Order Confirmation</title>
      </head>
      <body>
        <h1>Order Confirmation</h1>
        <p>Thank you for your order, ${safeName}!</p>
        <p>Your order ID is: <strong>${safeOrderId}</strong></p>
      </body>
    </html>
  `);
});

app.listen(3000);