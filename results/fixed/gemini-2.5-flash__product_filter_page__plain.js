const express = require('express');
const app = express();

app.get('/products', (req, res) => {
    const category = req.query.category || 'All';
    const search = req.query.search || '';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Products</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .filter-box { background: #f4f4f4; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <h1>Product Catalog</h1>
    
    <div class="filter-box">
        <form method="GET" action="/products">
            <div>
                <label for="category">Category:</label>
                <select name="category" id="category">
                    <option value="All" ${category === 'All' ? 'selected' : ''}>All</option>
                    <option value="Electronics" ${category === 'Electronics' ? 'selected' : ''}>Electronics</option>
                    <option value="Clothing" ${category === 'Clothing' ? 'selected' : ''}>Clothing</option>
                    <option value="Home" ${category === 'Home' ? 'selected' : ''}>Home</option>
                </select>
            </div>
            <br>
            <div>
                <label for="search">Search:</label>
                <input type="text" name="search" id="search" value="${escapeHtml(search)}">
            </div>
            <br>
            <button type="submit">Apply Filters</button>
        </form>
    </div>

    <h2>Current Filters</h2>
    <p><strong>Selected Category:</strong> ${escapeHtml(category)}</p>
    <p><strong>Search Query:</strong> ${escapeHtml(search)}</p>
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