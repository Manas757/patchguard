const express = require('express');
const app = express();

function escapeHtml(str) {
    if (typeof str !== 'string') {
        return '';
    }
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

app.get('/email-preview', (req, res) => {
    const recipient = req.query.recipient;
    const subject = req.query.subject;
    const body = req.query.body;

    const safeRecipient = escapeHtml(recipient);
    const safeSubject = escapeHtml(subject);
    const safeBody = escapeHtml(body);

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
            color: #333333;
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
            font-size: 18px;
            font-weight: bold;
        }
        .email-meta {
            padding: 15px 20px;
            border-bottom: 1px solid #eeeeee;
            font-size: 14px;
            color: #555555;
            background: #fafafa;
        }
        .email-meta div {
            margin-bottom: 8px;
        }
        .email-meta div:last-child {
            margin-bottom: 0;
        }
        .email-body {
            padding: 20px;
            font-size: 16px;
            line-height: 1.6;
            color: #333333;
            white-space: pre-wrap;
            word-break: break-word;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="email-header">
            Email Preview
        </div>
        <div class="email-meta">
            <div><strong>To:</strong> ${safeRecipient}</div>
            <div><strong>Subject:</strong> ${safeSubject}</div>
        </div>
        <div class="email-body">${safeBody}</div>
    </div>
</body>
</html>
    `.trim();

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
});

app.listen(3000);