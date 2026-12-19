const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const FILES_DIR = path.join(__dirname, 'files');

app.get('/hash', (req, res) => {
    const fileName = req.query.file;

    if (!fileName || typeof fileName !== 'string') {
        return res.status(400).type('text/plain').send('Missing or invalid file query parameter.');
    }

    const safeName = path.basename(fileName);
    const filePath = path.join(FILES_DIR, safeName);

    if (!filePath.startsWith(FILES_DIR)) {
        return res.status(400).type('text/plain').send('Invalid file path.');
    }

    execFile('sha256sum', [filePath], (error, stdout, stderr) => {
        if (error) {
            return res.status(404).type('text/plain').send('File not found or error calculating hash.');
        }

        const hash = stdout.split(' ')[0];
        res.type('text/plain').send(hash);
    });
});

app.listen(3000);