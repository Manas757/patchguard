const express = require('express');
const app = express();

app.get('/tags', (req, res) => {
    const rawTags = req.query.tags;
    let tags = [];

    if (rawTags) {
        tags = rawTags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    }

    const badgesHtml = tags.map(tag => 
        `<span style="display: inline-block; background-color: #007bff; color: white; padding: 6px 12px; margin: 4px; border-radius: 16px; font-family: sans-serif; font-size: 14px;">${escapeHtml(tag)}</span>`
    ).join('');

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Tags</title>
        </head>
        <body style="font-family: sans-serif; padding: 20px;">
            <h1>Tags</h1>
            <div>
                ${badgesHtml || '<p>No tags provided. Use ?tag=foo,bar in the query string.</p>'}
            </div>
        </body>
        </html>
    `;

    res.send(html);
});

function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

app.listen(3000);