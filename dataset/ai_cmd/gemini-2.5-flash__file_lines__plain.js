const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();

app.get('/lines', (req, res) => {
    const fileName = req.query.file;

    if (!fileName) {
        return res.status(400).type('text/plain').send('Missing file query parameter');
    }

    const safeFileName = path.basename(fileName);
    const filePath = path.join(__dirname, 'files', safeFileName);

    execFile('wc', ['-l', filePath], (error, stdout, stderr) => {
        if (error) {
            return res.status(404).type('text/plain').send('File not found or error executing command');
        }
        res.type('text/plain').send(stdout.trim());
    });
});

app.listen(3000);