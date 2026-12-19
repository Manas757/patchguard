const express = require('express');
const app = express();

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

app.get('/error', (req, res) => {
    const rawMessage = req.query.message;
    const message = typeof rawMessage === 'string' ? escapeHtml(rawMessage) : 'An unknown error occurred.';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Error</title>
</head>
<body>
    <h1>Error</h1>
    <p>${message}</p>
</body>
</html>`;

    res.status(400).send(html);
});

app.listen(3000);