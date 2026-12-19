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

app.get('/products', (req, res) => {
    const category = req.query.category || '';
    const search = req.query.search || '';

    const safeCategory = escapeHtml(category);
    const safeSearch = escapeHtml(search);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Products</title>
</head>
<body>
    <h1>Product Filter Results</h1>
    <div>
        <p><strong>Selected Category:</strong> ${safeCategory ? safeCategory : 'None'}</p>
        <p><strong>Search Query:</strong> ${safeSearch ? safeSearch : 'None'}</p>
    </div>
    <hr>
    <form method="GET" action="/products">
        <div>
            <label for="category">Category:</label>
            <input type="text" id="category" name="category" value="${safeCategory}">
        </div>
        <div>
            <label for="search">Search:</label>
            <input type="text" id="search" name="search" value="${safeSearch}">
        </div>
        <button type="submit">Filter</button>
    </form>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
});

app.listen(3000);