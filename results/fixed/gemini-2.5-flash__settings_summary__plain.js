const express = require('express');
const app = express();

app.get('/settings', (req, res) => {
    const { nickname, theme, homepage } = req.query;

    const safeNickname = nickname ? escapeHtml(nickname) : 'Not provided';
    const safeTheme = theme ? escapeHtml(theme) : 'Not provided';
    
    let safeHomepage = 'Not provided';
    if (homepage) {
        try {
            const parsedUrl = new URL(homepage);
            if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
                safeHomepage = `<a href="${escapeHtml(parsedUrl.href)}">${escapeHtml(parsedUrl.href)}</a>`;
            }
        } catch (e) {
            // Invalid URL, fallback or ignore
        }
    }

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Settings Summary</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .container { max-width: 500px; padding: 20px; border: 1px solid #ccc; border-radius: 5px; }
        h1 { font-size: 24px; margin-bottom: 20px; }
        ul { list-style-type: none; padding: 0; }
        li { margin-bottom: 10px; }
        strong { display: inline-block; width: 120px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Settings Summary</h1>
        <ul>
            <li><strong>Nickname:</strong> ${safeNickname}</li>
            <li><strong>Theme:</strong> ${safeTheme}</li>
            <li><strong>Homepage:</strong> ${safeHomepage}</li>
        </ul>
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