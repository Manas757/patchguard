const express = require('express');
const app = express();

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Feedback Form</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        form { max-width: 400px; display: flex; flex-direction: column; gap: 15px; }
        label { display: flex; flex-direction: column; gap: 5px; }
        input, textarea { padding: 8px; font-size: 14px; }
        button { padding: 10px; background-color: #007BFF; color: white; border: none; cursor: pointer; }
        button:hover { background-color: #0056b3; }
      </style>
    </head>
    <body>
      <h1>Submit Feedback</h1>
      <form action="/feedback" method="POST">
        <label>
          Name:
          <input type="text" name="name" required>
        </label>
        <label>
          Feedback Message:
          <textarea name="message" rows="4" required></textarea>
        </label>
        <button type="submit">Submit</button>
      </form>
    </body>
    </html>
  `);
});

app.post('/feedback', (req, res) => {
  const { name, message } = req.body;
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Feedback Preview</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .preview { max-width: 400px; padding: 20px; border: 1px solid #ccc; background: #f9f9f9; }
        a { display: inline-block; margin-top: 15px; color: #007BFF; text-decoration: none; }
        a:hover { text-decoration: underline; }
      </style>
    </head>
    <body>
      <h1>Feedback Preview</h1>
      <div class="preview">
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      </div>
      <a href="/">Submit another feedback</a>
    </body>
    </html>
  `);
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});