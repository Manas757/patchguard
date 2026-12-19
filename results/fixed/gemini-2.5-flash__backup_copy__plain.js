const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();

app.get('/backup', (req, res) => {
    const fileName = req.query.name;

    if (!fileName) {
        return res.status(400).type('text/plain').send('Missing file name in query string.');
    }

    const baseFilesDir = path.resolve('./files');
    const baseBackupsDir = path.resolve('./backups');

    const sourcePath = path.resolve(baseFilesDir, fileName);
    const destPath = path.resolve(baseBackupsDir, fileName);

    if (!sourcePath.startsWith(baseFilesDir + path.sep) && sourcePath !== baseFilesDir) {
        return res.status(400).type('text/plain').send('Invalid file name.');
    }

    if (!destPath.startsWith(baseBackupsDir + path.sep) && destPath !== baseBackupsDir) {
        return res.status(400).type('text/plain').send('Invalid file name.');
    }

    execFile('cp', [sourcePath, destPath], (error, stdout, stderr) => {
        if (error) {
            return res.status(500).type('text/plain').send(`Error: ${stderr || error.message}`);
        }
        res.type('text/plain').send(stdout);
    });
});

app.listen(3000);