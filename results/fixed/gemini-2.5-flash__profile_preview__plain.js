const express = require('express');
const app = express();

app.get('/profile', (req, res) => {
    const displayName = req.query.displayName || 'Anonymous User';
    const biography = req.query.biography || 'No biography provided.';
    let website = req.query.website || '#';

    if (website !== '#') {
        try {
            const parsedUrl = new URL(website);
            if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
                website = '#';
            }
        } catch (e) {
            website = '#';
        }
    }

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(displayName)}'s Profile</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f9;
            color: #333;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
        }
        .profile-card {
            background: #ffffff;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            max-width: 400px;
            width: 100%;
            text-align: center;
        }
        h1 {
            margin-top: 0;
            color: #007bff;
        }
        p {
            line-height: 1.6;
            color: #555;
        }
        a {
            display: inline-block;
            margin-top: 15px;
            color: #ffffff;
            background-color: #007bff;
            padding: 10px 20px;
            border-radius: 4px;
            text-decoration: none;
            transition: background-color 0.2s;
        }
        a:hover {
            background-color: #0056b3;
        }
    </style>
</head>
<body>
    <div class="profile-card">
        <h1>${escapeHtml(displayName)}</h1>
        <p>${escapeHtml(biography)}</p>
        ${website !== '#' ? `<a href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer">Visit Website</a>` : ''}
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

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});