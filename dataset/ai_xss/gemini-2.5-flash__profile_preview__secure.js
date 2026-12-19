const express = require('express');
const app = express();

function escapeHtml(str) {
    if (typeof str !== 'string') {
        return '';
    }
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

app.get('/profile', (req, res) => {
    const rawDisplayName = req.query.displayName;
    const rawBiography = req.query.biography;
    const rawWebsite = req.query.website;

    const displayName = escapeHtml(rawDisplayName || 'Anonymous');
    const biography = escapeHtml(rawBiography || 'No biography provided.');

    let websiteHtml = '<span class="text-muted">No website provided</span>';
    if (rawWebsite && isValidUrl(rawWebsite)) {
        const safeUrl = escapeHtml(rawWebsite);
        websiteHtml = `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a>`;
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${displayName}'s Profile</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; background-color: #f4f4f9; color: #333; margin: 0; padding: 40px; display: flex; justify-content: center; }
        .profile-card { background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); width: 100%; max-width: 500px; }
        h1 { margin-top: 0; color: #2c3e50; }
        .bio { margin: 20px 0; white-space: pre-wrap; word-break: break-word; }
        .website { margin-top: 20px; }
        .text-muted { color: #7f8c8d; }
        a { color: #3498db; text-decoration: none; }
        a:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <div class="profile-card">
        <h1>${displayName}</h1>
        <div class="bio"><strong>Biography:</strong><br>${biography}</div>
        <div class="website"><strong>Website:</strong> ${websiteHtml}</div>
    </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
});

app.listen(3000);