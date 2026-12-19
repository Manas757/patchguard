const express = require('express');
const { execFile } = require('child_process');
const app = express();

app.get('/head', (req, res) => {
    const fileName = req.query.file;
    const linesParam = req.query.lines;

    if (!fileName || typeof fileName !== 'string') {
        return res.status(400).type('text/plain').send('Missing or invalid "file" query parameter.');
    }

    let lines = 10;
    if (linesParam !== undefined) {
        const parsed = parseInt(linesParam, 10);
        if (isNaN(parsed) || parsed < 0) {
            return res.status(400).type('text/plain').send('Invalid "lines" query parameter.');
        }
        lines = parsed;
    }

    execFile('head', ['-n', String(lines), fileName], { timeout: 5000 }, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).type('text/plain').send(stderr || error.message);
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(3000);