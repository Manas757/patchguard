const express = require('express');
const app = express();

app.get('/search', (req, res) => {
    const query = req.query.q || '';
    const escapedQuery = query
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Search Results</title>
</head>
<body>
    <h1>Search Results</h1>
    <form action="/search" method="GET">
        <input type="text" name="q" value="${escapedQuery}">
        <button type="submit">Search</button>
    </form>
    <p>You searched for: <strong>${escapedQuery}</strong></p>
</body>
</html>
    `;

    res.send(html);
});

app.listen(3000);