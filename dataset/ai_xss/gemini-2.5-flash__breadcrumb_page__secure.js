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

app.get('/category', (req, res) => {
    const rawCategory = req.query.category;
    const rawSubcategory = req.query.subcategory;

    const category = escapeHtml(rawCategory);
    const subcategory = escapeHtml(rawSubcategory);

    let breadcrumb = 'Home';

    if (category) {
        breadcrumb += ` &gt; ${category}`;
    }

    if (subcategory) {
        breadcrumb += ` &gt; ${subcategory}`;
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Category</title>
</head>
<body>
    <nav aria-label="Breadcrumb">
        <p>${breadcrumb}</p>
    </nav>
</body>
</html>`;

    res.send(html);
});

app.listen(3000);