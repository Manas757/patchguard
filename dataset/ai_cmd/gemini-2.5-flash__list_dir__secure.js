const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;
const BASE_DIR = path.join(__dirname, 'files');

app.get('/list', (req, res) => {
    const folderName = req.query.folder;

    if (!folderName || typeof folderName !== 'string') {
        res.status(400).type('text/plain').send('Error: Missing or invalid folder query parameter.');
        return;
    }

    const safePath = path.normalize(folderName).replace(/^(\.\.[\/\\])+/, '');
    const targetDir = path.join(BASE_DIR, safePath);

    if (!targetDir.startsWith(BASE_DIR)) {
        res.status(403).type('text/plain').send('Error: Access denied.');
        return;
    }

    execFile('ls', [targetDir], (error, stdout, stderr) => {
        if (error) {
            res.status(500).type('text/plain').send(`Error: ${stderr.trim() || error.message}`);
            return;
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(PORT);