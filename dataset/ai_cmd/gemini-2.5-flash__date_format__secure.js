const express = require('express');
const { execFile } = require('child_process');

const app = express();
const PORT = 3000;

app.get('/date', (req, res) => {
    const format = req.query.format;

    if (typeof format !== 'string' || format.length === 0) {
        return res.status(400).type('text/plain').send('Error: Missing or invalid "format" query parameter.');
    }

    if (format.length > 100) {
        return res.status(400).type('text/plain').send('Error: Format string is too long.');
    }

    const args = ['+' + format];

    execFile('date', args, { timeout: 2000 }, (error, stdout, stderr) => {
        if (error) {
            return res.status(400).type('text/plain').send('Error: Invalid date format.');
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(PORT);