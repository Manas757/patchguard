const express = require('express');
const app = express();

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.get('/settings', (req, res) => {
  const nickname = escapeHtml(req.query.nickname);
  const theme = escapeHtml(req.query.theme);
  const homepage = escapeHtml(req.query.homepage);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Settings Summary</title>
</head>
<body>
  <h1>Settings Summary</h1>
  <ul>
    <li><strong>Nickname:</strong> ${nickname}</li>
    <li><strong>Theme Name:</strong> ${theme}</li>
    <li><strong>Homepage URL:</strong> ${homepage}</li>
  </ul>
</body>
</html>`;

  res.send(html);
});

app.listen(3000);