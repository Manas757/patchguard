const express = require('express');
const app = express();

app.get('/greet', (req, res) => {
    const name = req.query.name || 'Guest';
    const rawColour = req.query.colour || 'black';

    // Validate colour against a strict allow-list or pattern (hex codes, rgb/rgba, hsl, or standard color names)
    const colorRegex = /^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]+|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)|hsl\(\s*\d+\s*,\s*[\d.]+\%?\s*,\s*[\d.]+\%?\s*\))$/;
    const colour = colorRegex.test(rawColour) ? rawColour : 'black';

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Greeting</title>
        </head>
        <body style="background-color: #f4f4f4; font-family: Arial, sans-serif; text-align: center; padding-top: 50px;">
            <h1 style="color: ${escapeHtml(colour)};">Hello, ${escapeHtml(name)}!</h1>
            <p>Your favourite colour is styled right here.</p>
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