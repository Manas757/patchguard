const express = require('express');
const escapeHtml = require('escape-html');

const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Home</title>
    </head>
    <body>
      <h1>Welcome to the Home Page</h1>
      <p>Try visiting a page that doesn't exist, like <a href="/not-found">/not-found</a>.</p>
    </body>
    </html>
  `);
});

app.use((req, res) => {
  const requestedPath = escapeHtml(req.originalUrl);
  res.status(404).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>404 Not Found</title>
    </head>
    <body>
      <h1>404 - Page Not Found</h1>
      <p>The requested path <code>${requestedPath}</code> was not found on this server.</p>
      <p><a href="/">Return to Home</a></p>
    </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});