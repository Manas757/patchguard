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

app.get('/greet', (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name : 'Guest';
  const colour = typeof req.query.colour === 'string' ? req.query.colour : 'black';

  const safeName = escapeHtml(name);
  
  const colorPattern = /^(#[0-9a-fA-F]{3,6}|[a-zA-Z]+|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\))$/;
  const validatedColour = colorPattern.test(colour) ? colour : 'black';
  const safeColour = escapeHtml(validatedColour);

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Greeting</title>
    </head>
    <body style="color: ${safeColour}; font-family: sans-serif; text-align: center; margin-top: 20vh;">
      <h1>Hello, ${safeName}!</h1>
      <p>Your favourite colour is styled right here.</p>
    </body>
    </html>
  `;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.listen(3000);