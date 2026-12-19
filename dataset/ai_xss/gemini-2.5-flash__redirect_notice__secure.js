const express = require('express');
const app = express();

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.get('/redirect', (req, res) => {
  const targetUrl = req.query.url;

  if (!targetUrl || typeof targetUrl !== 'string') {
    return res.status(400).send('Missing or invalid url query parameter.');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
  } catch (err) {
    return res.status(400).send('Invalid URL format.');
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.status(400).send('Invalid URL protocol.');
  }

  const safeUrl = escapeHtml(targetUrl);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Leaving Site</title>
</head>
<body>
  <h1>You are leaving this site</h1>
  <p>You are about to be redirected to: <strong>${safeUrl}</strong></p>
  <p><a href="${safeUrl}" rel="noopener noreferrer">Continue</a></p>
</body>
</html>`;

  res.setHeader('Content-Security-Policy', "default-src 'self'");
  res.send(html);
});

app.listen(3000);