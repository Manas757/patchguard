const express = require('express');
const escapeHtml = require('escape-html');
const { URL } = require('url');
const app = express();

app.get('/redirect', (req, res) => {
    const targetUrl = req.query.url;

    if (!targetUrl) {
        return res.status(400).send('<h1>Error</h1><p>Missing "url" query parameter.</p>');
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(targetUrl);
    } catch (e) {
        return res.status(400).send('<h1>Error</h1><p>Invalid URL.</p>');
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        return res.status(400).send('<h1>Error</h1><p>Invalid URL protocol.</p>');
    }

    const safeUrl = escapeHtml(parsedUrl.toString());

    const html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Leaving Site</title>
        </head>
        <body style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
            <h1>You are leaving this site</h1>
            <p>You are about to be redirected to:</p>
            <p style="word-break: break-all; color: #555;">${safeUrl}</p>
            <p><a href="${safeUrl}" style="font-size: 1.2em; color: #0066cc;">Continue</a></p>
        </body>
        </html>
    `;

    res.send(html);
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});