const express = require('express');
const app = express();

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

app.get('/tags', (req, res) => {
    const rawTags = req.query.tags;
    let tagsArray = [];

    if (typeof rawTags === 'string' && rawTags.trim() !== '') {
        tagsArray = rawTags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    }

    const badgesHtml = tagsArray.map(tag => {
        const safeTag = escapeHtml(tag);
        return `<span style="display: inline-block; padding: 0.25em 0.6em; font-size: 75%; font-weight: 700; line-height: 1; color: #fff; text-align: center; white-space: nowrap; vertical-align: baseline; border-radius: 0.25rem; background-color: #007bff; margin-right: 5px; margin-bottom: 5px;">${safeTag}</span>`;
    }).join('');

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Tags</title>
</head>
<body style="font-family: Arial, sans-serif; padding: 20px;">
    <h1>Tag Badges</h1>
    <div>
        ${badgesHtml || '<p>No tags provided. Use ?tags=tag1,tag2 in the URL.</p>'}
    </div>
</body>
</html>
    `;

    res.send(html);
});

app.listen(3000);