const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const FILES_DIR = path.join(__dirname, 'files');

app.get('/grep', (req, res) => {
    const { word, file } = req.query;

    if (!word || typeof word !== 'string' || !file || typeof file !== 'string') {
        return res.status(400).type('text/plain').send('Error: "word" and "file" query parameters are required and must be strings.');
    }

    if (path.isAbsolute(file) || file.includes('..') || file.includes('/') || file.includes('\\')) {
        return res.status(400).type('text/plain').send('Error: Invalid file name.');
    }

    const filePath = path.join(FILES_DIR, file);

    execFile('grep', ['-F', word, filePath], { timeout: 5000 }, (error, stdout, stderr) => {
        if (error) {
            if (error.code === 1) {
                return res.type('text/plain').send('');
            }
            return res.status(500).type('text/plain').send('Error executing search.');
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(3000);