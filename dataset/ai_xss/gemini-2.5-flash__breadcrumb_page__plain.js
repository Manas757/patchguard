const express = require('express');
const app = express();

app.get('/category', (req, res) => {
    const category = req.query.category || 'General';
    const subcategory = req.query.subcategory;

    let breadcrumbs = 'Home &gt; ' + escapeHtml(category);
    if (subcategory) {
        breadcrumbs += ' &gt; ' + escapeHtml(subcategory);
    }

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Category Page</title>
</head>
<body>
    <nav aria-label="Breadcrumb">
        <p>${breadcrumbs}</p>
    </nav>
    <h1>${escapeHtml(subcategory || category)}</h1>
    <p>Welcome to the ${escapeHtml(subcategory ? subcategory : category)} page.</p>
</body>
</html>
    `;

    res.send(html);
});

function escapeHtml(str) {
    if (!str) return '';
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