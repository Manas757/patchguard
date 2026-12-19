const express = require('express');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;

const FILES_DIR = path.resolve(__dirname, 'files');
const BACKUPS_DIR = path.resolve(__dirname, 'backups');

app.get('/backup', (req, res) => {
    const fileName = req.query.file;

    if (!fileName || typeof fileName !== 'string') {
        res.status(400).type('text/plain').send('Error: Missing or invalid "file" query parameter.');
        return;
    }

    const sanitizedFileName = path.basename(fileName);
    const sourcePath = path.resolve(FILES_DIR, sanitizedFileName);
    const destPath = path.resolve(BACKUPS_DIR, sanitizedFileName);

    if (!sourcePath.startsWith(FILES_DIR + path.sep)) {
        res.status(400).type('text/plain').send('Error: Invalid file path.');
        return;
    }

    execFile('cp', [sourcePath, destPath], (error, stdout, stderr) => {
        if (error) {
            res.status(500).type('text/plain').send(`Error: ${stderr || error.message}`);
            return;
        }
        res.type('text/plain').send(stdout || 'Backup completed successfully.');
    });
});

app.listen(PORT);