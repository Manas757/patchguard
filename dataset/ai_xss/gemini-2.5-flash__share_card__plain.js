const express = require('express');
const app = express();

app.get('/share', (req, res) => {
  const title = req.query.title || 'Default Title';
  const description = req.query.description || 'Default description.';
  const image = req.query.image || 'https://via.placeholder.com/1200x630';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:image" content="${escapeHtml(image)}">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:title" content="${escapeHtml(title)}">
    <meta property="twitter:description" content="${escapeHtml(description)}">
    <meta property="twitter:image" content="${escapeHtml(image)}">

    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #f0f2f5;
            margin: 0;
            padding: 40px 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            box-sizing: border-box;
        }
        .card {
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            max-width: 600px;
            width: 100%;
            overflow: hidden;
            border: 1px solid #e1e4e8;
        }
        .card-image-container {
            width: 100%;
            height: 315px;
            background-color: #e1e4e8;
            overflow: hidden;
        }
        .card-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .card-content {
            padding: 24px;
        }
        .card-title {
            font-size: 24px;
            font-weight: 700;
            color: #1a1a1a;
            margin: 0 0 12px 0;
            line-height: 1.3;
        }
        .card-description {
            font-size: 16px;
            color: #4a4a4a;
            margin: 0;
            line-height: 1.5;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="card-image-container">
            <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" class="card-image" onerror="this.src='https://via.placeholder.com/1200x630?text=Image+Not+Found'">
        </div>
        <div class="card-content">
            <h1 class="card-title">${escapeHtml(title)}</h1>
            <p class="card-description">${escapeHtml(description)}</p>
        </div>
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

app.listen(3000);