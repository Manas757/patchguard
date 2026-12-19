const express = require('express');
const escapeHtml = require('escape-html');
const app = express();

app.get('/', (req, res) => {
  res.send('<h1>Home Page</h1><p>Try visiting a page that doesn\'t exist, like <a href="/not-found">/not-found</a>.</p>');
});

app.use((req, res) => {
  res.status(404).send(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>404 Not Found</title>
    <style>
        body { font-family: sans-serif; text-align: center; padding-top: 50px; }
        h1 { font-size: 50px; color: #d9534f; }
        p { font-size: 20px; color: #333; }
        code { background: #f1f1f1; padding: 4px 8px; border-radius: 4px; }
    </style>
</head>
<body>
    <h1>404</h1>
    <p>Sorry, the requested URL path <code>${escapeHtml(req.originalUrl)}</code> was not found on this server.</p>
    <p><a href="/">Go back home</a></p>
</body>
</html>`);
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});