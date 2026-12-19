const express = require('express');
const app = express();

app.get('/redirect', (req, res) => {
    const targetUrl = req.query.url;

    if (!targetUrl) {
        return res.status(400).send('<h1>Error</h1><p>Missing "url" query parameter.</p>');
    }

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
            <p style="word-break: break-all; color: #555;">${targetUrl}</p>
            <p><a href="${targetUrl}" style="font-size: 1.2em; color: #0066cc;">Continue</a></p>
        </body>
        </html>
    `;

    res.send(html);
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});