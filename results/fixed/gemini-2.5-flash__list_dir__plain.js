const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();

app.get('/list', (req, res) => {
    const folder = req.query.folder || '';
    const baseDir = path.resolve(__dirname, 'files');
    const targetPath = path.resolve(baseDir, folder);

    if (!targetPath.startsWith(baseDir)) {
        return res.status(403).type('text/plain').send('Access denied');
    }

    execFile('ls', [targetPath], (error, stdout, stderr) => {
        if (error) {
            res.status(500).type('text/plain').send(stderr || error.message);
        } else {
            res.type('text/plain').send(stdout);
        }
    });
});

app.listen(3000);