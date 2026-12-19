const express = require('express');
const app = express();

app.get('/confirmation', (req, res) => {
    const customerName = req.query.name || 'Valued Customer';
    const orderId = req.query.orderId || 'N/A';

    const html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Order Confirmation</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f4f9;
                    color: #333;
                    text-align: center;
                    padding-top: 50px;
                }
                .container {
                    background-color: #ffffff;
                    margin: 0 auto;
                    padding: 30px;
                    border-radius: 8px;
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                    max-width: 500px;
                }
                h1 {
                    color: #2c3e50;
                }
                p {
                    font-size: 18px;
                    line-height: 1.6;
                }
                .order-id {
                    font-weight: bold;
                    color: #27ae60;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Thank You for Your Order!</h1>
                <p>Hello, <strong>${escapeHtml(customerName)}</strong>.</p>
                <p>We have successfully received your order.</p>
                <p>Your Order ID is: <span class="order-id">${escapeHtml(orderId)}</span></p>
            </div>
        </body>
        </html>
    `;

    res.send(html);
});

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});