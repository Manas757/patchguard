const express = require('express');
const escapeHtml = require('escape-html');
const app = express();

app.get('/email-preview', (req, res) => {
  const { recipient, subject, body } = req.query;

  const safeRecipient = escapeHtml(recipient ? String(recipient) : '');
  const safeSubject = escapeHtml(subject ? String(subject) : '');
  const safeBody = escapeHtml(body ? String(body) : '');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Preview</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f7;
            margin: 0;
            padding: 20px;
            color: #333;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
            overflow: hidden;
        }
        .email-header {
            background: #007bff;
            color: #ffffff;
            padding: 20px;
        }
        .email-header h1 {
            margin: 0;
            font-size: 20px;
        }
        .email-meta {
            padding: 15px 20px;
            background: #f8f9fa;
            border-bottom: 1px solid #e9ecef;
            font-size: 14px;
        }
        .email-meta div {
            margin-bottom: 8px;
        }
        .email-meta div:last-child {
            margin-bottom: 0;
        }
        .label {
            font-weight: bold;
            color: #555;
            display: inline-block;
            width: 80px;
        }
        .email-body {
            padding: 20px;
            font-size: 16px;
            line-height: 1.6;
            white-space: pre-wrap;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="email-header">
            <h1>Email Preview</h1>
        </div>
        <div class="email-meta">
            <div><span class="label">To:</span> ${safeRecipient}</div>
            <div><span class="label">Subject:</span> ${safeSubject}</div>
        </div>
        <div class="email-body">
            ${safeBody}
        </div>
    </div>
</body>
</html>
  `;

  res.send(html);
});

app.listen(3000);