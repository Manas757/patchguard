const express = require('express');
const escapeHtml = require('escape-html');
const app = express();

app.get('/search', (req, res) => {
    const query = req.query.q || '';
    const safeQuery = escapeHtml(query);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Search Results</title>
</head>
<body>
    <h1>Search Results</h1>
    <p>You searched for: <strong>${safeQuery}</strong></p>
    <form action="/search" method="GET">
        <input type="text" name="q" value="${safeQuery}">
        <button type="submit">Search</button>
    </form>
</body>
</html>`;

    res.send(html);
});

app.listen(3000);