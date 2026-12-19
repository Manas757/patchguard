const express = require('express');
const app = express();

app.use(express.urlencoded({ extended: true }));

const escapeHtml = (str) => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Feedback Form</title>
    </head>
    <body>
        <h1>Submit Feedback</h1>
        <form action="/feedback" method="POST">
            <div>
                <label for="name">Name:</label><br>
                <input type="text" id="name" name="name" required>
            </div>
            <br>
            <div>
                <label for="message">Feedback Message:</label><br>
                <textarea id="message" name="message" rows="4" required></textarea>
            </div>
            <br>
            <button type="submit">Submit</button>
        </form>
    </body>
    </html>
  `);
});

app.post('/feedback', (req, res) => {
  const { name, message } = req.body;

  const safeName = escapeHtml(name);
  const safeMessage = escapeHtml(message);

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Feedback Preview</title>
    </head>
    <body>
        <h1>Feedback Preview</h1>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Message:</strong> ${safeMessage}</p>
        <br>
        <a href="/">Submit another feedback</a>
    </body>
    </html>
  `);
});

app.listen(3000);