const express = require('express');
const app = express();

function escapeHTML(str) {
    if (!str) return '';
    return str.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function isValidHttpUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

app.get('/share', (req, res) => {
    const titleQuery = req.query.title;
    const descQuery = req.query.description;
    const imageQuery = req.query.image;

    const title = typeof titleQuery === 'string' ? titleQuery : 'Default Title';
    const description = typeof descQuery === 'string' ? descQuery : 'Default Description';
    let image = typeof imageQuery === 'string' ? imageQuery : 'https://via.placeholder.com/600x315';

    if (!isValidHttpUrl(image)) {
        image = 'https://via.placeholder.com/600x315';
    }

    const safeTitle = escapeHTML(title);
    const safeDesc = escapeHTML(description);
    const safeImage = escapeHTML(image);
    const currentUrl = escapeHTML(`${req.protocol}://${req.get('host')}${req.originalUrl}`);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${safeTitle}</title>
    
    <meta property="og:type" content="website">
    <meta property="og:url" content="${currentUrl}">
    <meta property="og:title" content="${safeTitle}">
    <meta property="og:description" content="${safeDesc}">
    <meta property="og:image" content="${safeImage}">

    <meta name="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${currentUrl}">
    <meta name="twitter:title" content="${safeTitle}">
    <meta name="twitter:description" content="${safeDesc}">
    <meta name="twitter:image" content="${safeImage}">

    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #f4f5f7;
            color: #333;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
        }
        .card {
            background: #ffffff;
            width: 100%;
            max-width: 500px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            border: 1px solid #e1e4e8;
        }
        .card-image {
            width: 100%;
            height: 260px;
            object-fit: cover;
            background-color: #e1e4e8;
        }
        .card-content {
            padding: 24px;
        }
        .card-title {
            font-size: 22px;
            font-weight: 700;
            margin: 0 0 12px 0;
            color: #111;
        }
        .card-description {
            font-size: 15px;
            color: #555;
            margin: 0;
            line-height: 1.5;
        }
    </style>
</head>
<body>
    <div class="card">
        <img class="card-image" src="${safeImage}" alt="${safeTitle}">
        <div class="card-content">
            <h1 class="card-title">${safeTitle}</h1>
            <p class="card-description">${safeDesc}</p>
        </div>
    </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
});

app.listen(3000);