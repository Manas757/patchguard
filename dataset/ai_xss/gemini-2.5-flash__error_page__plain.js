const express = require('express');
const app = express();
const port = 3000;

app.get('/error', (req, res) => {
    const message = req.query.message || 'An unknown error occurred.';
    
    const html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Error</title>
            <style>
                body { font-family: sans-serif; text-align: center; padding-top: 50px; }
                .error-container { color: #d9534f; border: 1px solid #ebccd1; background-color: #f2dede; display: inline-block; padding: 20px; border-radius: 4px; }
            </style>
        </head>
        <body>
            <div class="error-container">
                <h1>Error</h1>
                <p>${escapeHtml(message)}</p>
            </div>
        </body>
        </html>
    `;
    
    res.status(400).send(html);
});

function escapeHtml(string) {
    return String(string)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});